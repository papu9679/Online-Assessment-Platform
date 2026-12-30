# Manual UPI payments

Use MongoDB Atlas or a replica set supporting transactions and partial indexes with $in (MongoDB 6+). Standalone MongoDB cannot commit wallet transactions, including quiz saves. Run npm ci in backend and frontend. Deploy both services together with payments disabled first.

## Merchant setup

In backend/.env for development, and Render → backend service → Environment for production, set:

```env
UPI_ID=your-merchant-id@bank
UPI_PAYEE_NAME=Your registered merchant name
UPI_ENABLED=false
```

Use the exact frontend origin for FRONTEND_BASE_URL with no trailing slash. Keep the existing Brevo configuration. No Vercel variables or uploaded QR files are needed. Set UPI_ENABLED=true and restart the backend when ready. Check the generated QR with your UPI app before sharing the checkout. Confirm the payee and amount without authorizing a payment. The ID and payee name are shown to customers. Never configure a PIN, password or OTP.

## Operations

Dashboard → Credits shows the balance and history. Each saved quiz uses one generation. The lifetime allowance is 10 plus all approved credits. Existing generation counts carry over. Admins remain unlimited. Prices and quantities are defined in backend/src/routes/payment.routes.js. The QR is generated locally per plan. UPI transfers happen outside Assessly. No payment gateway checks settlement.

Admin → Payments lists pending requests. Check payer identity, amount, beneficiary and 12-digit UPI reference against the actual settled bank deposit before approving. If ownership is unclear, investigate before taking action. A screenshot or reference alone is insufficient. Approval grants the saved plan once. Rejection requires a reason and releases the reference for corrected submission. Neither rejection nor disabling purchases refunds money. Handle refunds separately with your bank. Disabling purchases keeps history and pending reviews available.

Email is best effort. Check the dashboard for authoritative status. The integration test uses temporary MongoDB and mocked email, never your configured database or bank. Set MONGOMS_SYSTEM_BINARY to your local mongod executable or RUN_PAYMENT_DB_TEST=true to download a test binary. Run node --test test/payments.test.js from backend.
