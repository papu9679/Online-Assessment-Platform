import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { sendEmail } from '../src/services/email.service.js';
import { notifyQuizReady } from '../src/services/quiz-ready.service.js';
import {
	signup,
	forgotPassword,
	resetPassword,
} from '../src/controllers/auth.controller.js';
import User from '../src/models/user.model.js';

const user = {
	_id: '0123456789abcdef01234567',
	password: 'dummy-hash',
	name: 'Test',
	email: 'owner@example.test',
};
const calls = [];
beforeEach((t) => {
	calls.length = 0;
	process.env.BREVO_API_KEY = 'fake-test-key';
	process.env.EMAIL_FROM = 'hello@example.test';
	process.env.EMAIL_FROM_NAME = 'Assessly Test';
	process.env.FRONTEND_BASE_URL = 'https://app.example.test';
	process.env.JWT_SECRET_KEY = 'test-only';
	t.mock.method(globalThis, 'fetch', async (url, options) => {
		assert.equal(url, 'https://api.brevo.com/v3/smtp/email');
		assert.equal(options.method, 'POST');
		assert.equal(options.headers['api-key'], 'fake-test-key');
		calls.push(JSON.parse(options.body));
		return Response.json({ messageId: 'msg-1' }, { status: 201 });
	});
	t.mock.method(User, 'findOne', async () => user);
	t.mock.method(User, 'create', async () => user);
});

function response() {
	return {
		status(code) {
			this.code = code;
			return this;
		},
		json(body) {
			this.body = body;
		},
	};
}

test('quiz confirmation uses the saved ID, owner and model', async () => {
	const info = await notifyQuizReady(
		user,
		{
			_id: 'abc123',
			title: 'Math',
			topic: 'Numbers',
			difficulty: 'EASY',
			questions: [],
			questionTimer: 30,
		},
		'Test model',
	);
	assert.equal(info.id, 'msg-1');
	assert.deepEqual(calls[0].sender, {
		email: process.env.EMAIL_FROM,
		name: process.env.EMAIL_FROM_NAME,
	});
	assert.deepEqual(calls[0].to, [{ email: user.email }]);
	assert.ok(
		calls[0].htmlContent.includes(
			'https://app.example.test/quiz/abc123/continue',
		),
	);
	assert.ok(calls[0].htmlContent.includes('Test model'));
});

test('reset waits for acceptance and sends only to the saved address', async () => {
	const res = response();
	await forgotPassword({ body: { email: user.email.toUpperCase() } }, res);
	assert.equal(res.code, 200);
	assert.deepEqual(calls[0].to, [{ email: user.email }]);
	assert.ok(
		calls[0].htmlContent.includes('https://app.example.test/reset-password/'),
	);
});

test('signup sends a welcome link', async () => {
	User.findOne.mock.mockImplementation(async () => null);
	const res = response();
	await signup({ body: { ...user, password: 'test-only' } }, res);
	assert.equal(res.code, 201);
	assert.ok(calls[0].htmlContent.includes('https://app.example.test/login'));
});

test('provider rejection preserves signup, reports reset failure and logs no private content', async (t) => {
	const log = t.mock.method(console, 'error', () => {});
	fetch.mock.mockImplementation(async () =>
		Response.json(
			{ code: 'validation_error', message: 'private' },
			{ status: 403 },
		),
	);
	const reset = response();
	await forgotPassword({ body: user }, reset);
	assert.equal(reset.code, 503);
	User.findOne.mock.mockImplementation(async () => null);
	const signupRes = response();
	await signup({ body: { ...user, password: 'test-only' } }, signupRes);
	await new Promise((resolve) => setImmediate(resolve));
	assert.equal(signupRes.code, 201);
	const output = JSON.stringify(log.mock.calls.map((call) => call.arguments));
	assert.match(output, /validation_error/);
	assert.doesNotMatch(output, /private|fake-test-key|owner@|reset-password\//);
});

test('invalid recipient and missing configuration never call Brevo', async () => {
	await assert.rejects(sendEmail('a@b.test,c@d.test'), {
		code: 'INVALID_RECIPIENT',
	});
	process.env.EMAIL_FROM = 'Assessly <hello@example.test>';
	await assert.rejects(sendEmail(user.email), { code: 'INVALID_EMAIL_FROM' });
	delete process.env.EMAIL_FROM;
	await assert.rejects(sendEmail(user.email), { code: 'MISSING_EMAIL_FROM' });
	delete process.env.BREVO_API_KEY;
	await assert.rejects(sendEmail(user.email), {
		code: 'MISSING_BREVO_API_KEY',
	});
	assert.equal(fetch.mock.callCount(), 0);
});

test('timeouts and missing message IDs fail explicitly', async () => {
	fetch.mock.mockImplementation(async () => {
		throw new DOMException('timeout', 'TimeoutError');
	});
	await assert.rejects(sendEmail(user.email), { code: 'BREVO_TIMEOUT' });
	fetch.mock.mockImplementation(async () => Response.json({}));
	await assert.rejects(sendEmail(user.email), { code: 'BREVO_ERROR' });
});

test('emailed recovery link works once and cannot be reused', async (t) => {
	let password = user.password;
	t.mock.method(User, 'findById', async () => ({ ...user, password }));
	t.mock.method(User, 'updateOne', async (filter, change) => {
		assert.equal(filter.password, password);
		password = change.$set.password;
		return { modifiedCount: 1 };
	});
	await forgotPassword({ body: { email: user.email } }, response());
	const token = calls[0].htmlContent.match(/reset-password\/([\w.-]+)/)[1];
	for (const expected of [200, 400]) {
		const res = response();
		await resetPassword(
			{ params: { token }, body: { password: 'new-test-value' } },
			res,
		);
		assert.equal(res.code, expected);
	}
	assert.equal(User.updateOne.mock.callCount(), 1);
});
