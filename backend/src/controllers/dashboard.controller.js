import { quizLimitFor } from '../quizPolicy.js';
import User from '../models/user.model.js';
import Attempt from '../models/attempt.model.js';
import Quiz from '../models/quiz.model.js';

export const getOverview = async (req, res) => {
	try {
		const userId = req.user.id;

		// 1. Get User
		const user = await User.findById(userId);

		if (!user) {
			return res.status(404).json({
				message: 'User not found',
			});
		}

		// 2. Get all completed attempts
		const completedAttempts = await Attempt.find({
			user: userId,
			status: 'COMPLETED',
		})
			.populate('quiz', 'title topic difficulty questions')
			.sort({ submittedAt: 1 });

		// 3. Completed quizzes count
		const completed = completedAttempts.length;

		// 4. Average Score
		let averageScore = 0;

		if (completed > 0) {
			const totalPercentage = completedAttempts.reduce(
				(sum, attempt) => sum + attempt.percentage,
				0,
			);

			averageScore = Math.round(totalPercentage / completed);
		}

		// 5. Highest + Lowest scoring attempt
		let highest = null;
		let lowest = null;

		if (completed > 0) {
			const highestAttempt = completedAttempts.reduce((prev, curr) =>
				curr.percentage > prev.percentage ? curr : prev,
			);

			const lowestAttempt = completedAttempts.reduce((prev, curr) =>
				curr.percentage < prev.percentage ? curr : prev,
			);

			highest = {
				quizId: highestAttempt.quiz._id,
				title: highestAttempt.quiz.title,
				topic: highestAttempt.quiz.topic,
				difficulty: highestAttempt.quiz.difficulty,
				score: highestAttempt.score,
				totalQuestions: highestAttempt.quiz.questions.length,
				percentage: highestAttempt.percentage,
			};

			lowest = {
				quizId: lowestAttempt.quiz._id,
				title: lowestAttempt.quiz.title,
				topic: lowestAttempt.quiz.topic,
				difficulty: lowestAttempt.quiz.difficulty,
				score: lowestAttempt.score,
				totalQuestions: lowestAttempt.quiz.questions.length,
				percentage: lowestAttempt.percentage,
			};
		}

		// 6. Send response
		return res.status(200).json({
			stats: {
				generated: user.aiQuizGeneratedCount,
				limit: quizLimitFor(user.role, user.purchasedCredits),
				completed,
				averageScore,
			},

			performance: {
				highest,
				lowest,
			},
		});
	} catch (error) {
		// console.log("Get Overview Error:", error);

		return res.status(500).json({
			message: 'Internal server error',
		});
	}
};

export const getAnalytics = async (req, res) => {
	try {
		const userId = req.user.id;

		// --------------------------------------------------
		// 1. Get user
		// Used for:
		// - generated quiz count
		// - basic performance summary
		// --------------------------------------------------
		const user = await User.findById(userId);

		if (!user) {
			return res.status(404).json({
				message: 'User not found',
			});
		}

		// --------------------------------------------------
		// 2. Get all quizzes created by the user
		// Used mainly for:
		// - collecting tags
		// - building word cloud frequency
		// --------------------------------------------------
		const quizzes = await Quiz.find({
			user: userId,
		}).select('tags');

		// --------------------------------------------------
		// 3. Create tag frequency map
		//
		// Example:
		// ["React", "JavaScript"]
		// ["React", "NodeJS"]
		//
		// becomes:
		// {
		//   React: 2,
		//   JavaScript: 1,
		//   NodeJS: 1
		// }
		// --------------------------------------------------
		const tagFrequency = {};

		quizzes.forEach((quiz) => {
			quiz.tags.forEach((tag) => {
				const normalizedTag = tag.trim();

				if (tagFrequency[normalizedTag]) {
					tagFrequency[normalizedTag] += 1;
				} else {
					tagFrequency[normalizedTag] = 1;
				}
			});
		});

		// --------------------------------------------------
		// 4. Convert tag frequency object into array
		//
		// Frontend expects:
		// [
		//   { name: "React", count: 4 },
		//   { name: "JavaScript", count: 3 }
		// ]
		// --------------------------------------------------
		const tags = Object.entries(tagFrequency)
			.map(([name, count]) => ({
				name,
				count,
			}))
			.sort((a, b) => b.count - a.count);

		// if needed to reduce select only top 10 tags

		// --------------------------------------------------
		// 5. Get only COMPLETED attempts
		//
		// EXPIRED / IN_PROGRESS attempts should not affect:
		// - average score
		// - performance summary
		// - score trend graph
		// --------------------------------------------------
		const completedAttempts = await Attempt.find({
			user: userId,
			status: 'COMPLETED',
		})
			.populate('quiz', 'title topic difficulty questions')
			.sort({
				submittedAt: 1,
			});

		// --------------------------------------------------
		// 6. Calculate completed quizzes count
		// --------------------------------------------------
		const completedQuizzes = completedAttempts.length;

		// --------------------------------------------------
		// 7. Calculate average score
		// --------------------------------------------------
		let averageScore = 0;

		if (completedQuizzes > 0) {
			const totalPercentage = completedAttempts.reduce(
				(sum, attempt) => sum + attempt.percentage,
				0,
			);

			averageScore = Math.round(totalPercentage / completedQuizzes);
		}

		// --------------------------------------------------
		// 8. Prepare line graph data
		//
		// Each completed attempt becomes one point
		// on the line graph.
		//
		// X-axis:
		// Quiz 1, Quiz 2, Quiz 3...
		//
		// Y-axis:
		// percentage
		//
		// Extra data is also sent because the frontend
		// tooltip will show quiz details on hover.
		// --------------------------------------------------
		const scoreTrend = completedAttempts.map((attempt) => {
			return {
				quizId: attempt.quiz._id,

				title: attempt.quiz.title,

				topic: attempt.quiz.topic,

				difficulty: attempt.quiz.difficulty,

				score: attempt.score,

				totalQuestions: attempt.quiz.questions.length,

				percentage: attempt.percentage,

				submittedAt: attempt.submittedAt,
			};
		});

		// --------------------------------------------------
		// 9. Prepare overall performance summary
		//
		// Used by PerformanceSummary.jsx
		// --------------------------------------------------
		const performance = {
			averageScore,

			completedQuizzes,

			generatedQuizzes: user.aiQuizGeneratedCount,
		};

		// --------------------------------------------------
		// 10. Final Analytics Response
		//
		// performance -> right top card
		// tags        -> word cloud
		// scoreTrend  -> line graph
		// --------------------------------------------------
		return res.status(200).json({
			performance,

			tags,

			scoreTrend,
		});
	} catch (error) {
		// console.log("Get Analytics Error:", error);

		return res.status(500).json({
			message: 'Internal server error',
		});
	}
};

export const getAdminOverview = async (req, res) => {
	try {
		const [users, quizzes, attempts, completedAttempts] = await Promise.all([
			User.countDocuments(),
			Quiz.countDocuments(),
			Attempt.countDocuments(),
			Attempt.countDocuments({ status: 'COMPLETED' }),
		]);

		return res.status(200).json({
			stats: {
				users,
				quizzes,
				attempts,
				completedAttempts,
			},
		});
	} catch (error) {
		return res.status(500).json({
			message: 'Unable to load admin overview',
		});
	}
};

export const getAdminUsers = async (req, res) => {
	res.set('Cache-Control', 'no-store');
	const page = Number(req.query.page ?? 1);
	const search = req.query.search ?? '';
	if (!Number.isSafeInteger(page) || page < 1 || page > 1000000 ||
		typeof search !== 'string' || search.length > 100) {
		return res.status(400).json({ message: 'Invalid page or search term.' });
	}

	try {
		const pattern = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
		const filter = search.trim() ? { $or: [{ name: pattern }, { email: pattern }] } : {};
		const limit = 15;
		const [total, users] = await Promise.all([
			User.countDocuments(filter),
			User.find(filter).select('_id name email role createdAt')
				.sort({ _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
		]);

		const match = { $match: { user: { $in: users.map(user => user._id) } } };
		const [quizzes, attempts] = await Promise.all([
			Quiz.aggregate([match, { $group: { _id: '$user', created: { $sum: 1 } } }]),
			Attempt.aggregate([match, { $group: {
				_id: '$user',
				attempted: { $sum: 1 },
				completed: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] } },
			} }]),
		]);

		const created = new Map(quizzes.map(row => [String(row._id), row.created]));
		const activity = new Map(attempts.map(row => [String(row._id), row]));
		return res.json({
			total, page, pages: Math.max(1, Math.ceil(total / limit)),
			users: users.map(({ _id, name, email, role, createdAt }) => {
				const id = String(_id);
				const stats = activity.get(id);
				return {
					id, name, email, role: role ?? 'USER', createdAt,
					created: created.get(id) ?? 0,
					attempted: stats?.attempted ?? 0,
					completed: stats?.completed ?? 0,
				};
			}),
		});
	} catch {
		return res.status(500).json({ message: 'Unable to load user activity.' });
	}
};
