export async function payment(path = '', body) {
	const response = await fetch(
		import.meta.env.VITE_BACKEND_BASE_URL + '/payments' + path,
		{
			credentials: 'include',
			method: body ? 'POST' : 'GET',
			headers: body ? { 'Content-Type': 'application/json' } : {},
			body: body && JSON.stringify(body),
		},
	);
	const result = await response.json().catch(() => null);
	if (!response.ok || !result)
		throw new Error(
			result?.message || 'Unable to load payments. Please retry.',
		);
	return result;
}

export const primary =
	'rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50';
export const secondary =
	'rounded-xl border border-slate-200 bg-panel px-4 py-2 text-sm font-semibold text-heading hover:text-accent disabled:opacity-40';
export const panel =
	'rounded-3xl border border-slate-200 bg-panel p-5 shadow-sm sm:p-6';
