// signup, login, logout, forget-password

import User from '../models/user.model.js';
import { hash, compare } from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createHmac } from 'node:crypto';
import forgotPasswordEmail from '../emails/forgotpassword.js';
import { sendEmail } from '../services/email.service.js';
import welcomeEmail from '../emails/welcome.js';

const signup = async (req, res) => {
	try {
		const { name, email, password } = req.body;

		// check user exist or not
		const checkUser = await User.findOne({ email });
		if (checkUser) {
			return res.status(400).json({
				message: 'User Already Exist',
			});
		}

		// hashing the password
		const hashedPwd = await hash(password, 10);

		const newUser = { name, email, password: hashedPwd };

		// store it in db
		const account = await User.create(newUser);

		// Welcome mail is optional once the account exists.
		const loginLink = `${process.env.FRONTEND_BASE_URL}/login`;
		const html = welcomeEmail(account.name, loginLink);
		void sendEmail(account.email, 'Welcome to Assessly!', html).catch(error => {
			console.error('Welcome email failed', { code: error.code, status: error.responseCode });
		});

		res.status(201).json({
			message: 'Account Created, Please log in!',
		});
	} catch (err) {
		return res.status(500).json({
			message: 'Internal Server Error',
		});
	}
};

const login = async (req, res) => {
	try {
		// req.body => email, pwd
		const { email, password: pwd } = req.body;

		// look for the user in db
		const data = await User.findOne({ email });

		if (!data) {
			return res.status(401).json({
				message: 'User does not exist',
			});
		}

		// compare pwd
		const hashedPwd = data.password;
		const result = await compare(pwd, hashedPwd);

		if (!result) {
			return res.status(401).json({
				message: 'Incorrect password or email',
			});
		}

		// generate jwt token
		const payload = {
			id: data._id,
			role: data.role,
			// email, pwd, other data
		};

		const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, { expiresIn: '7d' });
		// console.log("token", token);

		// 1. in cookies
		res.cookie('token', token, {
			httpOnly: true, // restrict the access of cookie via JavaScript code
			secure: true,
			sameSite: 'none',
		});

		// 2. inside json
		return res.status(201).json({
			message: 'Logged in',
			user: {
				name: data.name,
				email: data.email,
				profilePic: data.profilePic,
				aiQuizGeneratedCount: data.aiQuizGeneratedCount,
				purchasedCredits: data.purchasedCredits,
				role: data.role,
			},
		});
	} catch (err) {
		return res.status(500).json({
			message: 'Internal Server Error',
		});
	}
};

const logout = (req, res) => {
	try {
		res.clearCookie('token', {
			httpOnly: true,
			secure: true,
			sameSite: 'none',
		});

		return res.status(201).json({
			message: 'Logout success',
		});
	} catch (err) {
		return res.status(500).json({
			message: 'Internal Server Error',
		});
	}
};

// Changing the password invalidates all outstanding recovery links.
function resetKey(user) {
	return createHmac('sha256', process.env.JWT_SECRET_KEY)
		.update('reset-password:' + user.password).digest();
}

const forgotPassword = async (req, res) => {
	try {
		// 1. Expecting => email
		const { email } = req.body;

		// 2. Verify email in DB
		const user = await User.findOne({ email });

		if (!user) {
			return res.status(404).json({
				message: 'User Not Found',
			});
		}

		const token = jwt.sign({ id: user._id }, resetKey(user), {
			audience: 'password-reset',
			expiresIn: '1d',
		});

		// 4. Create a link
		const link = `${process.env.FRONTEND_BASE_URL}/reset-password/${token}`;

		// 5. Template for email
		const html = forgotPasswordEmail(link);

		// 6. Send the email
		const subject = 'Reset Your Password';
		try {
			await sendEmail(user.email, subject, html);
		} catch (error) {
			console.error('Password reset email failed', { code: error.code, status: error.responseCode });
			return res.status(503).json({ message: 'Unable to send the reset email. Please try again later.' });
		}

		// 7. res => success
		return res.status(200).json({
			message: 'Link sent to your email!',
		});
	} catch (err) {
		return res.status(500).json({
			message: 'Server Error',
		});
	}
};

const resetPassword = async (req, res) => {
	const invalid = () => res.status(400).json({
		message: 'This reset link is invalid or expired. Request a new link.',
	});
	try {
		const { token } = req.params;
		const { password } = req.body;
		if (typeof password !== 'string' || password.length < 6) {
			return res.status(400).json({ message: 'Use at least 6 characters.' });
		}

		// The decoded ID only selects the verification key. Verify before writing.
		const id = jwt.decode(token)?.id;
		if (typeof id !== 'string' || !/^[a-f0-9]{24}$/i.test(id)) return invalid();
		const user = await User.findById(id);
		if (!user) return invalid();
		jwt.verify(token, resetKey(user), { audience: 'password-reset', algorithms: ['HS256'] });

		const update = await User.updateOne(
			{ _id: id, password: user.password },
			{ $set: { password: await hash(password, 10) } },
		);
		if (!update.modifiedCount) return invalid();
		return res.status(200).json({ message: 'Password updated successfully.' });
	} catch (err) {
		if (err instanceof jwt.JsonWebTokenError) return invalid();
		return res.status(500).json({ message: 'Unable to update your password.' });
	}
};

export { signup, login, logout, forgotPassword, resetPassword };
