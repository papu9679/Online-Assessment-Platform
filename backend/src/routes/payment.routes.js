import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import QRCode from 'qrcode';
import { verifyToken } from '../middlewares/verify.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import User from '../models/user.model.js';
import Payment from '../models/payment.model.js';
import { quizLimitFor } from '../quizPolicy.js';
import { sendEmail } from '../services/email.service.js';
import paymentEmail from '../emails/payment.js';

const router = Router();
const admin = requireRole('ADMIN');
const plans = [
	{ name: 'Starter', amount: 1, credits: 5 },
	{ name: 'Popular', amount: 49, credits: 50 },
	{ name: 'Pro', amount: 99, credits: 120 },
];

function merchant() {
	const id = process.env.UPI_ID?.trim();
	const name = process.env.UPI_PAYEE_NAME?.trim();
	if (
		process.env.UPI_ENABLED !== 'true' ||
		!id ||
		!name ||
		!/^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(id) ||
		name.length > 80
	)
		return null;
	return { id, name };
}

function notify(email, payment) {
	void sendEmail(
		email,
		'Assessly payment · ' + payment.status,
		paymentEmail(payment),
	).catch((error) => console.error('Payment email failed', error.code));
}

router.use(verifyToken, (req, res, next) => {
	res.set('Cache-Control', 'no-store');
	if (
		req.method === 'POST' &&
		(!req.is('application/json') ||
			req.get('origin') !== process.env.FRONTEND_BASE_URL ||
			!req.get('origin'))
	) {
		return res.status(403).json({ message: 'Invalid payment request origin.' });
	}
	next();
});

router.get('/', async (req, res) => {
	const user = await User.findById(req.user.id);
	if (!user) return res.status(404).json({ message: 'Account unavailable.' });
	const limit = quizLimitFor(user.role, user.purchasedCredits);
	res.json({
		plans,
		merchant: merchant(),
		used: user.aiQuizGeneratedCount,
		purchased: user.purchasedCredits,
		limit,
		balance:
			limit === null ? null : Math.max(0, limit - user.aiQuizGeneratedCount),
	});
});

router.get('/qr/:plan', async (req, res) => {
	const payee = merchant();
	const plan = plans.find((item) => item.name === req.params.plan);
	if (!payee || !plan) return res.sendStatus(404);
	const params = new URLSearchParams({
		pa: payee.id,
		pn: payee.name,
		am: plan.amount.toFixed(2),
		cu: 'INR',
		tn: 'Assessly ' + plan.name,
	});
	const uri = 'upi://pay?' + params.toString().replaceAll('+', '%20');
	res.json({
		uri,
		qr: await QRCode.toDataURL(uri, { width: 320 }),
		payee,
		plan,
	});
});

function history(isAdmin) {
	return async (req, res) => {
		const filter = isAdmin ? {} : { user: req.user.id };
		const page = Number(req.query.page ?? 1);
		if (!Number.isInteger(page) || page < 1 || page > 100000)
			return res.sendStatus(400);
		if (isAdmin && req.query.status) {
			if (!['PENDING', 'APPROVED', 'REJECTED'].includes(req.query.status))
				return res.sendStatus(400);
			filter.status = req.query.status;
		}
		const query = Payment.find(filter)
			.sort({ _id: -1 })
			.skip((page - 1) * 15)
			.limit(16);
		if (isAdmin)
			query.populate('user', 'name email').populate('reviewedBy', 'name');
		else query.select('-reviewedBy -user');
		const rows = await query.lean();
		res.json({ rows: rows.slice(0, 15), more: rows.length > 15 });
	};
}
router.get('/history', history(false));
router.get('/admin', admin, history(true));

router.post(
	'/',
	rateLimit({
		windowMs: 3600000,
		limit: 10,
		keyGenerator: (req) => String(req.user.id),
		message: { message: 'Too many submissions. Try again in an hour.' },
	}),
	async (req, res) => {
		const payee = merchant();
		if (!payee)
			return res.status(503).json({ message: 'Payments are disabled.' });
		const { plan, utr, amount, payeeId } = req.body ?? {};
		const selected = plans.find((item) => item.name === plan);
		if (
			!selected ||
			selected.amount !== amount ||
			payee.id !== payeeId ||
			typeof utr !== 'string' ||
			!/^\d{12}$/.test(utr)
		) {
			return res.status(400).json({
				message: 'Check the 12-digit UTR and refresh the plan details.',
			});
		}
		const user = await User.findById(req.user.id);
		if (!user || user.role === 'ADMIN')
			return res
				.status(403)
				.json({ message: 'Only regular users need credits.' });
		const payment = await Payment.create({
			user: user._id,
			plan,
			amount: selected.amount,
			credits: selected.credits,
			payee: payee.id,
			utr,
		});
		notify(user.email, payment);
		res.status(201).json({
			message: 'Reference received. Credits are pending bank verification.',
		});
	},
);

router.post('/:id/review', admin, async (req, res) => {
	const { status, reason, verified } = req.body ?? {};
	const approve = status === 'APPROVED';
	if (
		!mongoose.isObjectIdOrHexString(req.params.id) ||
		(approve
			? verified !== true
			: status !== 'REJECTED' ||
				typeof reason !== 'string' ||
				!reason.trim() ||
				reason.length > 250)
	) {
		return res.status(400).json({
			message: 'Confirm bank verification or enter a rejection reason.',
		});
	}
	const result = await mongoose.connection.transaction(async (session) => {
		const payment = await Payment.findOneAndUpdate(
			{
				_id: req.params.id,
				status: 'PENDING',
				user: { $ne: req.user.id },
			},
			{
				$set: {
					status,
					reviewedBy: req.user.id,
					reviewedAt: new Date(),
					reason: approve ? '' : reason.trim(),
				},
			},
			{ session, returnDocument: 'after' },
		);
		if (!payment) return null;
		const user = approve
			? await User.findByIdAndUpdate(
					payment.user,
					{ $inc: { purchasedCredits: payment.credits } },
					{ session },
				)
			: await User.findById(payment.user).session(session);
		if (!user) throw new Error('Missing payer');
		return { payment, email: user.email };
	});
	if (!result)
		return res.status(409).json({
			message: 'Request unavailable or already reviewed. Refresh the list.',
		});
	notify(result.email, result.payment);
	res.json({
		message: approve
			? 'Payment approved and credits added.'
			: 'Payment rejected.',
	});
});

router.use((error, req, res, next) => {
	if (res.headersSent) return next(error);
	if (error.code === 11000)
		return res.status(409).json({
			message:
				'This reference is already on file. Check your history or contact support.',
		});
	console.error('Payment operation failed', error.name, error.code);
	res.status(500).json({
		message: 'Payment service unavailable. Check history before retrying.',
	});
});
export default router;
