import generateQuizWithGemini from './gemini/quiz.gemini.service.js';
import generateQuizWithOmnix from './omnix/quiz.omnix.service.js';
import generateQuizWithOpenAI from "./openAI/quiz.openAI.service.js";
// import generateQuizWithGroq from "./groq/quiz.groq.service.js";

const quizServices = [
	// generateQuizWithGemini,
	generateQuizWithOmnix,
	generateQuizWithOpenAI,
	// generateQuizWithGroq,
];

export async function generateQuizFromAI(quizConfig, providers = quizServices, timeoutMs = 40000) {
	for (const provider of providers) {
		const controller = new AbortController();
		let timer;
		try {
			const deadline = new Promise((_, reject) => {
				timer = setTimeout(() => {
					controller.abort();
					reject(new Error('Provider timed out'));
				}, timeoutMs);
			});
			const result = await Promise.race([provider(quizConfig, controller.signal), deadline]);
			if (result?.quiz?.questions?.length !== quizConfig.numberOfQuestions) {
				throw new Error('Incomplete quiz');
			}
			return result;
		} catch (error) {
			console.error(provider.name, controller.signal.aborted ? 'timed out' : error.message);
		} finally {
			clearTimeout(timer);
		}
	}
	throw new Error('No provider returned a complete quiz.', { cause: 'PROVIDERS_UNAVAILABLE' });
}
