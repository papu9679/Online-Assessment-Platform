import { useEffect, useState } from 'react';
import { payment, primary, secondary, panel } from './api.js';
import PaymentHistory from './PaymentHistory.jsx';

function Checkout({ plan, onClose, onSuccess }) {
	const [details, setDetails] = useState(null);
	const [utr, setUtr] = useState('');
	const [error, setError] = useState('');
	const [busy, setBusy] = useState(false);
	useEffect(() => {
		payment('/qr/' + plan.name)
			.then(setDetails)
			.catch((e) => setError(e.message));
	}, [plan.name]);

	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		setBusy(true);
		setError('');
		try {
			const result = await payment('', {
				plan: details.plan.name,
				amount: details.plan.amount,
				payeeId: details.payee.id,
				utr,
			});
			onSuccess(result.message);
		} catch (e) {
			setError(e.message);
			setBusy(false);
		}
	}

	return (
		<section className={panel}>
			<div className="flex items-center justify-between gap-3">
				<h2 className="text-xl font-bold">Pay with UPI</h2>
				<button className={secondary} disabled={busy} onClick={onClose}>
					Change plan
				</button>
			</div>
			{details && (
				<div className="mt-5 grid gap-6 lg:grid-cols-2">
					<div className="rounded-2xl bg-canvas p-5 text-center">
						<p className="text-2xl font-black">
							₹{details.plan.amount} · {details.plan.credits} credits
						</p>
						<img
							className="mx-auto my-4 w-52 rounded-xl"
							src={details.qr}
							alt="Scan to pay using UPI"
						/>
						<p className="font-bold wrap-anywhere">{details.payee.name}</p>
						<p className="mb-4 text-sm wrap-anywhere">{details.payee.id}</p>
						<a className="font-bold text-accent underline" href={details.uri}>
							Open UPI app
						</a>
					</div>
					<form className="self-center space-y-4" onSubmit={submit}>
						<h3 className="text-lg font-bold">Already paid?</h3>
						<p className="text-sm leading-6 text-slate-500">
							Verify the recipient and amount in your UPI app. Pay only once,
							then enter the reference from your successful transfer. Never
							share your PIN or OTP.
						</p>
						<label className="block text-sm font-bold">
							UPI reference number (UTR)
							<input
								required
								inputMode="numeric"
								pattern="[0-9]{12}"
								maxLength={12}
								className="mt-2 w-full rounded-xl border border-slate-200 bg-canvas p-3 tracking-wider"
								placeholder="12 digits"
								value={utr}
								onChange={(e) => setUtr(e.target.value.trim())}
							/>
						</label>
						<button className={primary} disabled={busy}>
							{busy ? 'Submitting…' : 'Submit for verification'}
						</button>
						<p className="text-xs text-slate-500">
							An admin will check the bank transfer before adding credits.
						</p>
					</form>
				</div>
			)}
			{!details && !error && <p>Loading payment details…</p>}
			{error && (
				<p className="mt-4 text-red-ink" role="alert">
					{error}
				</p>
			)}
		</section>
	);
}

export default function Credits() {
	const [wallet, setWallet] = useState(null);
	const [plan, setPlan] = useState(null);
	const [notice, setNotice] = useState('');
	const [refresh, setRefresh] = useState(0);
	const [error, setError] = useState('');

	useEffect(() => {
		let active = true;
		payment()
			.then((data) => {
				if (active) {
					setWallet(data);
					setError('');
				}
			})
			.catch((e) => {
				if (active) setError(e.message);
			});
		return () => {
			active = false;
		};
	}, [refresh]);

	function reload() {
		setRefresh((value) => value + 1);
	}

	return (
		<div className="space-y-6 text-heading">
			<div className="flex items-center justify-between gap-3">
				<h1 className="text-3xl font-black tracking-tight">Quiz credits</h1>
				<button className={secondary} onClick={reload}>
					Refresh
				</button>
			</div>
			{error && <p role="alert">{error}</p>}
			{notice && (
				<p role="status" className="rounded-2xl bg-indigo-50 p-4 text-accent">
					{notice}
				</p>
			)}
			{!wallet && !error && <p>Loading credits…</p>}
			{wallet && (
				<>
					<div className="rounded-3xl bg-linear-to-r from-indigo-700 to-violet-600 p-6 text-white">
						<p className="text-xs font-bold uppercase tracking-widest">
							Available credits
						</p>
						<p className="my-2 text-4xl font-black">
							{wallet.balance ?? 'Unlimited'}
						</p>
						<p className="text-sm">
							{wallet.limit === null
								? 'Admin access'
								: '10 free + ' + wallet.purchased + ' purchased'}{' '}
							· {wallet.used} quizzes generated
						</p>
					</div>
					{wallet.limit !== null &&
						(plan ? (
							<Checkout
								plan={plan}
								onClose={() => setPlan(null)}
								onSuccess={(message) => {
									setNotice(message);
									setPlan(null);
									reload();
								}}
							/>
						) : (
							<section>
								<h2 className="text-xl font-bold">Buy credits</h2>
								<p className="mt-1 text-sm text-slate-500">
									One credit per successfully generated quiz. No expiry or
									subscription.
								</p>
								{!wallet.merchant && (
									<p className="mt-3 font-semibold text-orange-ink">
										UPI purchases are currently unavailable.
									</p>
								)}
								<div className="mt-4 grid gap-4 sm:grid-cols-3">
									{wallet.plans.map((item) => (
										<div
											key={item.name}
											className={
												panel +
												(item.name === 'Popular'
													? ' ring-2 ring-indigo-500'
													: '')
											}
										>
											<h3 className="font-bold text-accent">{item.name}</h3>
											<p className="mt-3 text-3xl font-black">₹{item.amount}</p>
											<p className="mb-5 mt-1 text-sm">
												{item.credits} credits
											</p>
											<button
												className={primary + ' w-full'}
												disabled={!wallet.merchant}
												onClick={() => {
													setNotice('');
													setPlan(item);
												}}
											>
												Choose {item.name}
											</button>
										</div>
									))}
								</div>
							</section>
						))}
					<PaymentHistory key={refresh} />
				</>
			)}
		</div>
	);
}
