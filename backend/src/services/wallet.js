import mongoose from 'mongoose';
import Quiz from '../models/quiz.model.js';
import User from '../models/user.model.js';
import { quizLimitFor } from '../quizPolicy.js';

// The counter and quiz must commit together, including concurrent last-credit requests.
export function saveGeneratedQuiz(fields) {
	return mongoose.connection.transaction(async (session) => {
		
		// Find the user and check if they have reached their quiz limit
		const user = await User.findById(fields.user).session(session);

		// If the user doesn't exist or has reached their limit, return null
		if (!user) return null;

		// Check if the user has reached their quiz limit
		const limit = quizLimitFor(user.role, user.purchasedCredits);

		// If the limit is not null and the user has reached or exceeded it, return null
		if (limit !== null && user.aiQuizGeneratedCount >= limit) return null;

		// Increment the user's quiz count and save the quiz
		user.aiQuizGeneratedCount += 1;

		// Save the user and quiz within the same transaction
		await user.save({ session, validateModifiedOnly: true });

		// Save the quiz
		const quiz = await new Quiz(fields).save({ session });

		return { user, quiz };
	});
}
