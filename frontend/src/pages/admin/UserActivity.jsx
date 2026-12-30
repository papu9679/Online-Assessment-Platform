import { useEffect, useState } from 'react';

const button = 'rounded-xl border border-slate-200 px-3 py-2 font-semibold hover:bg-indigo-50 disabled:opacity-40';

export default function UserActivity() {
	const [query, setQuery] = useState({ search: '', page: 1 });
	const [data, setData] = useState(null);
	const [error, setError] = useState('');

	function change(next) {
		setData(null);
		setError('');
		setQuery({ ...query, ...next });
	}

	useEffect(() => {
		const controller = new AbortController();
		const timer = setTimeout(async () => {
			try {
				const params = new URLSearchParams(query);
				const response = await fetch(
					`${import.meta.env.VITE_BACKEND_BASE_URL}/dashboard/admin-users?${params}`,
					{ credentials: 'include', signal: controller.signal },
				);
				if (!response.ok) throw new Error();
				const result = await response.json();
				if (!controller.signal.aborted) setData(result);
			} catch {
				if (!controller.signal.aborted) setError('Unable to load user activity.');
			}
		}, 250);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [query]);

	return (
		<section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-panel text-sm shadow-sm">
			<div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
				<div>
					<h2 className="text-xl font-black">User activity</h2>
					<p className="mt-1 text-slate-500">Attempts include completed, ongoing and expired quizzes.</p>
				</div>
				<input type="search" aria-label="Search by name or email" placeholder="Search by name or email"
					className="w-full rounded-xl border border-slate-200 bg-canvas px-4 py-3 focus:outline-indigo-500 sm:w-72"
					value={query.search} maxLength={100}
					onChange={event => change({ search: event.target.value, page: 1 })} />
			</div>
			{!data?.users.length ? (
				<div role="status" className="p-8 text-center">
					{error || (!data ? 'Loading users…' : query.search ? 'No matching users.' : 'No users yet.')}
					{error && <button className={button + ' ml-3'} onClick={() => change({})}>Retry</button>}
				</div>
			) : (
				<>
					<div className="overflow-x-auto">
						<table aria-label="User quiz activity" className="w-full whitespace-nowrap text-left tabular-nums">
							<thead className="bg-canvas text-xs uppercase tracking-wider text-slate-500">
								<tr>
									{['User', 'Role', 'Created', 'Attempted', 'Completed', 'Joined'].map(label =>
										<th key={label} scope="col" className="px-5 py-4">{label}</th>)}
								</tr>
							</thead>
							<tbody>
								{data.users.map(user => (
									<tr key={user.id} className="border-t border-slate-200">
										<th scope="row" className="max-w-xs whitespace-normal px-5 py-4 wrap-anywhere">
											{user.name}
											<div className="mt-1 text-xs font-normal text-slate-500">{user.email}</div>
										</th>
										<td className="px-5"><span className={'rounded-full px-3 py-1 text-xs font-bold ' +
											(user.role === 'ADMIN' ? 'bg-orange-50 text-orange-ink' : 'bg-indigo-50 text-accent')}>
											{user.role}
										</span></td>
										<td className="px-5 font-semibold">{user.created}</td>
										<td className="px-5 font-semibold">{user.attempted}</td>
										<td className="px-5 font-bold text-emerald-ink">{user.completed}</td>
										<td className="px-5 text-slate-500">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-5">
						<span aria-live="polite">{data.total} {data.total === 1 ? 'account' : 'accounts'} · Page {data.page} of {data.pages}</span>
						<div className="flex gap-2">
							<button className={button} disabled={data.page <= 1} onClick={() => change({ page: data.page - 1 })}>Previous</button>
							<button className={button} disabled={data.page >= data.pages} onClick={() => change({ page: data.page + 1 })}>Next</button>
						</div>
					</div>
				</>
			)}
		</section>
	);
}
