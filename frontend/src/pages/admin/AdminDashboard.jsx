import PaymentHistory from '../payments/PaymentHistory.jsx';
import UserActivity from './UserActivity.jsx';
import React, { useEffect, useState } from 'react';

function AdminDashboard() {
	const [tab, setTab] = useState('Users');
	const [data, setData] = useState(null);
	const [error, setError] = useState('');

	useEffect(() => {
		const loadAdminOverview = async () => {
			try {
				const response = await fetch(
					`${import.meta.env.VITE_BACKEND_BASE_URL}/dashboard/admin-overview`,
					{
						credentials: 'include',
					},
				);
				const result = await response.json();
				if (!response.ok)
					throw new Error(result.message || 'Unable to load admin overview');
				setData(result);
			} catch (requestError) {
				setError(requestError.message);
			}
		};

		loadAdminOverview();
	}, []);

	const cards = [
		[
			'Users',
			data?.stats.users || 0,
			'Registered accounts',
			'bg-indigo-50 text-accent',
		],
		[
			'Quizzes',
			data?.stats.quizzes || 0,
			'AI-generated learning sets',
			'bg-orange-50 text-orange-ink',
		],
		[
			'Attempts',
			data?.stats.attempts || 0,
			'Practice sessions started',
			'bg-emerald-50 text-emerald-ink',
		],
		[
			'Completed',
			data?.stats.completedAttempts || 0,
			'Finished assessments',
			'bg-violet-50 text-violet-ink',
		],
	];

	return (
		<main className="min-h-[calc(100vh-73px)] bg-canvas px-5 py-10 text-heading sm:px-8">
			<div className="mx-auto max-w-6xl">
				<div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-orange-ink">
							Control center
						</p>
						<h1 className="mt-2 text-4xl font-black tracking-tight">
							Admin overview
						</h1>
						<p className="mt-3 text-sm text-slate-500">
							Track quiz creation and participation across Assessly.
						</p>
					</div>
					<span className="rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-black uppercase tracking-wider text-orange-ink">
						ADMIN ACCESS
					</span>
				</div>

				{error && (
					<div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-ink">
						{error}
					</div>
				)}

				<div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
					{cards.map(([label, value, description, color]) => (
						<div
							key={label}
							className="rounded-3xl border border-slate-200 bg-panel p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10"
						>
							<div
								className={`inline-flex rounded-xl px-3 py-2 text-xs font-black uppercase tracking-wider ${color}`}
							>
								{label}
							</div>
							<p className="mt-6 text-4xl font-black">{value}</p>
							<p className="mt-2 text-sm leading-5 text-slate-500">
								{description}
							</p>
						</div>
					))}
				</div>

				<div className="mt-8 flex gap-2">
          {['Users', 'Payments'].map(item => (
            <button key={item} aria-pressed={tab === item} onClick={() => setTab(item)}
              className={'rounded-full px-5 py-2 text-sm font-bold ' + (tab === item ? 'bg-indigo-600 text-white' : 'bg-panel text-heading')}>
              {item}
            </button>
          ))}
        </div>
        {tab === 'Users' ? <UserActivity /> : <PaymentHistory admin />}

			</div>
		</main>
	);
}

export default AdminDashboard;
