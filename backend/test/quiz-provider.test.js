import test from 'node:test';
import assert from 'node:assert/strict';

for (const key of ['GEMINI_API_KEY', 'OMNIX_API_KEY', 'FREEMODEL_API_KEY']) {
	process.env[key] = 'offline-test';
}
const { generateQuizFromAI } = await import('../src/services/quiz.service.js');

test('a stalled provider is cancelled and the next model returns the quiz', async () => {
	let signal;
	const stalled = (_, s) => {
		signal = s;
		return new Promise(() => {});
	};
	const backup = async () => ({
		modelName: 'backup',
		quiz: { questions: [{}] },
	});
	const result = await generateQuizFromAI(
		{ numberOfQuestions: 1 },
		[stalled, backup],
		15,
	);
	assert.equal(signal.aborted, true);
	assert.equal(result.modelName, 'backup');
});

test('incomplete output and provider failures do not create a quiz', async () => {
	const short = async () => ({ quiz: { questions: [] } });
	const offline = async () => {
		throw new Error('offline');
	};
	await assert.rejects(
		generateQuizFromAI({ numberOfQuestions: 10 }, [short, offline]),
		{
			cause: 'PROVIDERS_UNAVAILABLE',
		},
	);
});
