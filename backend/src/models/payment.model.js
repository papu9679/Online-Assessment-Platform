import mongoose from 'mongoose';

const ref = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };
const schema = new mongoose.Schema(
	{
		user: { ...ref, required: true },
		plan: { type: String, required: true },
		amount: { type: Number, required: true, min: 1 }, // whole INR
		credits: { type: Number, required: true, min: 1 },
		payee: { type: String, required: true },
		utr: { type: String, required: true, match: /^\d{12}$/ },
		status: {
			type: String,
			enum: ['PENDING', 'APPROVED', 'REJECTED'],
			default: 'PENDING',
		},
		reviewedBy: ref,
		reviewedAt: Date,
		reason: String,
	},
	{ timestamps: true },
);

schema.index({ user: 1, _id: -1 });
// Rejected typos should not permanently block the legitimate payer.
schema.index(
	{ utr: 1 },
	{
		unique: true,
		partialFilterExpression: { status: { $in: ['PENDING', 'APPROVED'] } },
	},
);
export default mongoose.model('Payment', schema);
