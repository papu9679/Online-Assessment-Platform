import quizReadyEmail from '../emails/quizReady.js';
import { sendEmail } from './email.service.js';

export async function notifyQuizReady(user, quiz, modelName) {
	if (!user?.email || /[,;\r\n]/.test(user.email)) throw new Error('Invalid quiz recipient');

	const link = new URL(`/quiz/${quiz._id}/continue`, process.env.FRONTEND_BASE_URL);
	if (!['https:', 'http:'].includes(link.protocol)) throw new Error('Invalid frontend URL');

	const html = quizReadyEmail(user.name, quiz, modelName, link.href);
	return sendEmail({ address: user.email }, 'Your Assessly quiz is ready!', html);
}
