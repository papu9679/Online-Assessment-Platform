import test from 'node:test';
import assert from 'node:assert/strict';
import {
	questionDeadline,
	secondsRemaining,
} from '../src/components/quiz/questionTime.js';

const start = Date.parse('2026-01-01T00:00:00Z');
const at = (seconds) => new Date(start + seconds * 1000).toISOString();
const attempt = {
	currentQuestionIndex: 0,
	startedAt: at(0),
	updatedAt: at(1),
	expiresAt: at(86400),
};

test('refresh preserves elapsed time on the first question', () => {
	assert.equal(
		secondsRemaining(questionDeadline(attempt, 40), 40, start + 13500),
		27,
	);
});

test('next question starts at the answer save time, even after reloading', () => {
	const next = { ...attempt, currentQuestionIndex: 1, updatedAt: at(22) };
	assert.equal(
		secondsRemaining(questionDeadline(next, 40), 40, start + 32000),
		30,
	);
});

test('delayed ticks and expired attempts reach zero without going negative', () => {
	assert.equal(
		secondsRemaining(questionDeadline(attempt, 40), 40, start + 90000),
		0,
	);
	assert.equal(
		questionDeadline({ ...attempt, expiresAt: at(10) }, 40),
		start + 10000,
	);
});
