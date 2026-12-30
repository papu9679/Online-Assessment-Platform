import test from 'node:test';
import assert from 'node:assert/strict';
import Quiz from '../src/models/quiz.model.js';
import Attempt from '../src/models/attempt.model.js';

test('the quiz owner gets the answer key only for a finished attempt', async (t) => {
	// Provider clients initialize on import. This read-only test never contacts them.
	for (const name of ['GEMINI_API_KEY', 'FREEMODEL_API_KEY', 'OMNIX_API_KEY']) {
		process.env[name] = 'offline-test';
	}
	const { getQuiz } = await import('../src/controllers/quiz.controller.js');
	const quiz = new Quiz({
		questions: [
			{ question: '2 + 2?', options: ['1', '2', '3', '4'], correctOption: 3 },
		],
	});
	const req = { user: { id: 'owner' }, params: { quizId: String(quiz._id) } };
	t.mock.method(Quiz, 'findOne', async (filter) => {
		assert.equal(filter.user, req.user.id);
		return quiz;
	});
	let finished = false;
	t.mock.method(Attempt, 'exists', async (filter) => {
		assert.equal(filter.user, req.user.id);
		assert.equal(filter.quiz, req.params.quizId);
		assert.deepEqual(filter.$or[0].status.$in, ['COMPLETED', 'EXPIRED']);
		return finished ? { _id: 'attempt' } : null;
	});
	for (finished of [false, true]) {
		const res = {
			status(code) {
				this.code = code;
				return this;
			},
			json(body) {
				this.body = body;
			},
		};
		await getQuiz(req, res);
		assert.equal(res.code, 200);
		const question = res.body.quiz.questions[0];
		assert.equal(question.options.length, 4);
		assert.equal(question.correctOption, finished ? 3 : undefined);
	}
});
