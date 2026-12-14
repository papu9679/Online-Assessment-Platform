import { rateLimit } from 'express-rate-limit';

export const quizGenerationLimiter = rateLimit({
	windowMs: 60 * 1000,

	limit: 2,
	skip: (_req, res) => res.locals.unlimitedQuizzes === true,

	standardHeaders: true,
	legacyHeaders: false,

	message: {
		message: 'Too many quiz generation requests. Please try again later.',
	},
});
