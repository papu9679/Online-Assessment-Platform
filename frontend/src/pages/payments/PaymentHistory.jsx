import { useEffect, useState } from 'react';
import { payment, primary, secondary, panel } from './api.js';

function Review({ row, done }) {
	const [action, setAction] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const approve = action === 'APPROVED';

	async function decide(event) {
		event.preventDefault();
		if (busy) return;
		const fields = new FormData(event.currentTarget);
		setBusy(true);
		try {
			const result = await payment('/' + row._id + '/review', {
				status: action,
				verified: fields.has('verified'),
				reason: fields.get('reason'),
			});
			done(result.message);
		} catch (e) {
			setError(e.message);
			setBusy(false);
		}
	}

	if (!action)
		return (
			<div className="mt-4 flex gap-2">
				<button className={primary} onClick={() => setAction('APPROVED')}>
					Approve
				</button>
				<button className={secondary} onClick={() => setAction('REJECTED')}>
					Reject
				</button>
			</div>
		);
	return (
		<form className="mt-4 space-y-3" onSubmit={decide}>
			{approve ? (
				<label className="block font-semibold">
					<input name="verified" type="checkbox" required className="mr-2" />I
					verified the payer, UTR {row.utr} and ₹{row.amount} deposit to{' '}
					{row.payee} in my bank records.
				</label>
			) : (
				<label className="block">
					Reason shared with the user
					<textarea
						required
						maxLength={250}
						name="reason"
						className="mt-2 block w-full rounded-xl border border-slate-200 bg-canvas p-3"
					/>
				</label>
			)}
			<div className="flex flex-wrap gap-2">
				<button disabled={busy} className={primary}>
					{approve ? 'Add ' + row.credits + ' credits' : 'Confirm rejection'}
				</button>
				<button
					disabled={busy}
					type="button"
					className={secondary}
					onClick={() => {
						setAction('');
						setError('');
					}}
				>
					Cancel
				</button>
			</div>
			{error && (
				<p role="alert" className="text-red-ink">
					{error}
				</p>
			)}
		</form>
	);
}

export default function PaymentHistory({ admin = false }) {
	const [status, setStatus] = useState(admin ? 'PENDING' : '');
	const [page, setPage] = useState(1);
	const [version, setVersion] = useState(0);
	const [result, setResult] = useState(null);
	const [message, setMessage] = useState('');
	function refresh(next = 1, notice = '') {
		setMessage(notice);
		setPage(next);
		setResult(null);
		setVersion((v) => v + 1);
	}

	useEffect(() => {
		let active = true;
		const path = admin ? '/admin' : '/history';
		payment(path + '?' + new URLSearchParams({ page, status }))
			.then((data) => {
				if (active) setResult(data);
			})
			.catch((e) => {
				if (active) setResult({ error: e.message });
			});
		return () => {
			active = false;
		};
	}, [admin, status, page, version]);

	return (
		<section className={panel + ' mt-6 text-sm'}>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h2 className="text-xl font-black">
					{admin ? 'Payment requests' : 'Payment history'}
				</h2>
				{admin && (
					<div className="flex gap-2">
						<select
							className={secondary}
							aria-label="Payment status"
							value={status}
							onChange={(e) => {
								setStatus(e.target.value);
								refresh();
							}}
						>
							<option value="">All payments</option>
							<option value="PENDING">Pending</option>
							<option value="APPROVED">Approved</option>
							<option value="REJECTED">Rejected</option>
						</select>
						<button className={secondary} onClick={() => refresh(page)}>
							Refresh
						</button>
					</div>
				)}
			</div>
			{admin && (
				<p className="mt-3 text-slate-500">
					Match the deposit in your bank records before approval. A reference
					alone does not prove payment.
				</p>
			)}
			{message && (
				<p role="status" className="mt-4 text-accent">
					{message}
				</p>
			)}
			{!result && <p className="mt-4">Loading payments…</p>}
			{result?.error && (
				<p className="mt-4" role="alert">
					{result.error}
				</p>
			)}
			{result?.rows?.length === 0 && (
				<p className="mt-5 text-slate-500">No payments to show.</p>
			)}
			{result?.rows?.map((row) => (
				<article
					key={row._id}
					className="mt-5 space-y-2 border-t border-slate-200 pt-5 wrap-anywhere"
				>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h3 className="font-bold">
							{row.plan} · ₹{row.amount} · {row.credits} credits
						</h3>
						<span
							className={
								'text-xs font-bold tracking-wider ' +
								{
									PENDING: 'text-orange-ink',
									APPROVED: 'text-emerald-ink',
									REJECTED: 'text-red-ink',
								}[row.status]
							}
						>
							{row.status}
						</span>
					</div>
					{admin && (
						<p>
							{row.user?.name} · {row.user?.email} · Paid to {row.payee}
						</p>
					)}
					<p className="text-slate-500">
						UTR {row.utr} · {new Date(row.createdAt).toLocaleString()}
					</p>
					{row.reviewedAt && (
						<p>
							Reviewed {new Date(row.reviewedAt).toLocaleString()}{' '}
							{admin && row.reviewedBy?.name}
						</p>
					)}
					{row.reason && <p>Reason: {row.reason}</p>}
					{admin && row.status === 'PENDING' && (
						<Review row={row} done={(notice) => refresh(1, notice)} />
					)}
				</article>
			))}
			{(page > 1 || result?.more) && (
				<div className="mt-4 flex gap-2">
					<button
						className={secondary}
						disabled={page === 1}
						onClick={() => refresh(page - 1)}
					>
						Previous
					</button>
					<button
						className={secondary}
						disabled={!result?.more}
						onClick={() => refresh(page + 1)}
					>
						Next
					</button>
				</div>
			)}
		</section>
	);
}
