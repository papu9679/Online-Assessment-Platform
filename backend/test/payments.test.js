import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import User from '../src/models/user.model.js';
import Payment from '../src/models/payment.model.js';
import Quiz from '../src/models/quiz.model.js';
import { saveGeneratedQuiz } from '../src/services/wallet.js';
import router from '../src/routes/payment.routes.js';
import express from 'express';
import cookieParser from 'cookie-parser';

test('manual UPI lifecycle and atomic quiz spending', { timeout: 1800000, skip: !process.env.MONGOMS_SYSTEM_BINARY && process.env.RUN_PAYMENT_DB_TEST !== 'true' }, async t => {
  const db = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  t.after(async () => { await mongoose.disconnect(); await db.stop(); });
  await mongoose.connect(db.getUri());
  await Promise.all([Payment.init(), User.init(), Quiz.init()]);
  Object.assign(process.env, { UPI_ENABLED:'false', UPI_ID:'test@bank', UPI_PAYEE_NAME:'Test Shop',
    JWT_SECRET_KEY:'test-only', FRONTEND_BASE_URL:'https://app.test', BREVO_API_KEY:'dummy', EMAIL_FROM:'test@example.org' });
  const app = express();
  app.use(express.json(), cookieParser(), router);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  const send = globalThis.fetch;
  const emails = [];
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    emails.push(JSON.parse(options.body));
    return new Response('{"messageId":"mock"}', { status:201 });
  });
  const [payer,admin] = await User.create(['USER','ADMIN'].map(role => ({
    name: role, role, email:role+'@example.org',password:'test-only',aiQuizGeneratedCount:10
  })));
  async function call(path, body, who = payer) {
    const token = jwt.sign({ id:who.id }, process.env.JWT_SECRET_KEY);
    const response = await send('http://127.0.0.1:'+server.address().port+path, {
      headers:{ cookie:'token='+token, origin:process.env.FRONTEND_BASE_URL,'Content-Type':'application/json' },
      method:body?'POST':'GET',body:body ? JSON.stringify(body) : undefined
    });
    return { status:response.status, data:await response.json() };
  }
  const input = { plan:'Starter', amount:29, credits:999, payeeId:'test@bank', utr:'012345678901' };
  assert.equal((await call('/', input)).status,503);
  process.env.UPI_ENABLED='true';
  assert.match((await call('/qr/Starter')).data.uri,/am=29.00/);
  assert.equal((await call('/', {...input,amount:1})).status,400);
  assert.equal((await call('/', input)).status,201);
  assert.equal((await call('/', input)).status,409);
  assert.equal((await call('/')).data.balance,0);
  const record = (await call('/admin',null,admin)).data.rows[0];
  assert.equal(record.credits,25);
  assert.equal((await call('/history',null,admin)).data.rows.length,0);
  const review = '/'+record._id+'/review';
  const approve = {status:'APPROVED', verified:true};
  assert.equal((await call(review,approve)).status,403);
  assert.equal((await call(review,{status:'APPROVED'},admin)).status,400);
  const results = await Promise.all([call(review,approve,admin),call(review,approve,admin)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.equal((await call('/')).data.balance,25);
  assert.equal((await call('/', input)).status,409);
  assert.equal((await call('/', {...input,utr:'123456789012'})).status,201);
  const pending = await Payment.findOne({status:'PENDING'});
  assert.equal((await call('/'+pending.id+'/review',{status:'REJECTED',reason:'Wrong amount'},admin)).status,200);
  assert.equal((await call('/')).data.balance,25);
  assert.equal(emails.length,4);
  await User.updateOne({_id:payer.id},{$set:{aiQuizGeneratedCount:34}});
  const quiz = { user:payer.id, title:'Test',topic:'JS',difficulty:'EASY',questionTimer:30,questions:[] };
  await assert.rejects(saveGeneratedQuiz({...quiz,title:''}));
  assert.equal((await call('/')).data.balance,1);
  const saved = await Promise.all([saveGeneratedQuiz(quiz),saveGeneratedQuiz(quiz)]);
  assert.equal(saved.filter(Boolean).length,1);
  assert.equal(await Quiz.countDocuments(),1);
  assert.equal((await call('/')).data.balance,0);
});
