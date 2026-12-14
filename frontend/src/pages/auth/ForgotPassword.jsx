import React, { useState } from 'react';
import { Link } from 'react-router';
import FormError from '../../components/feedback/FormError.jsx';
import FormSuccess from '../../components/feedback/FormSuccess.jsx';

function ForgotPassword() {
	const [email, setEmail] = useState('');
	const [error, setError] = useState('');
	const [success, setSuccess] = useState('');

	const handleSubmit = async (e) => {
		e.preventDefault();

		console.log({ email });
		setError('');
		setSuccess('');

		// Forgot password API call here
		try {
			const api = `${import.meta.env.VITE_BACKEND_BASE_URL}/auth/forgot-password`;
			const options = {
				// 1. Specify the HTTP method
				method: 'POST',

				// 2. Define content types and authentication
				headers: {
					'Content-Type': 'application/json',
				},

				// 3. for cookies
				credentials: 'include',

				// 4. Serialize your JavaScript object into a JSON string
				body: JSON.stringify({
					email,
				}),
			};

			const res = await fetch(api, options);
			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.message);
			}

			if (data) {
				setSuccess(data.message);
			}
		} catch (err) {
			setError(err.message);
		}
	};

	return (
		<main className="relative flex min-h-[calc(100vh-73px)] items-center justify-center overflow-hidden bg-canvas px-6 py-12 text-heading">
			{/* ================= BACKGROUND ================= */}
			<div className="pointer-events-none absolute inset-0 overflow-hidden">
				{/* Animated Glows */}
				<div className="absolute -left-32 top-20 h-80 w-80 animate-pulse rounded-full bg-violet-600/20 blur-[120px]" />

				<div className="absolute -right-32 bottom-10 h-96 w-96 animate-pulse rounded-full bg-indigo-600/20 blur-[130px]" />

				<div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/5 blur-[130px]" />

				{/* Grid */}
				<div
					className="absolute inset-0 opacity-[0.03]"
					style={{
						backgroundImage:
							'linear-gradient(var(--color-slate-200) 1px, transparent 1px), linear-gradient(90deg, var(--color-slate-200) 1px, transparent 1px)',
						backgroundSize: '50px 50px',
					}}
				/>
			</div>

			{/* ================= FORGOT PASSWORD CONTAINER ================= */}
			<div className="relative z-10 w-full max-w-md">
				{/* Badge */}
				<div className="mb-6 text-center">
					<div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-accent backdrop-blur-xl">
						<span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
						Account Recovery
					</div>
				</div>

				{/* ================= CARD ================= */}
				<div className="group relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-panel/75 p-8 shadow-2xl shadow-slate-900/10 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 sm:p-10">
					{/* Card Glow */}
					<div className="pointer-events-none absolute -right-20 -top-20 h-44 w-44 rounded-full bg-violet-500/10 blur-3xl transition-all duration-500 group-hover:bg-violet-500/20" />

					{/* ================= HEADER ================= */}
					<div className="relative mb-8 text-center">
						{/* Icon */}
						<div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-400 shadow-lg shadow-violet-500/10">
							<svg
								className="h-7 w-7"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={1.8}
									d="M12 11c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm6 0V8a6 6 0 10-12 0v3m-1 0h14a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2z"
								/>
							</svg>
						</div>

						<h1 className="text-3xl font-black tracking-tight">
							Forgot password?
						</h1>

						<p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
							No worries. Enter your registered email and we'll send you
							instructions to reset your password.
						</p>
					</div>

					{/* ================= FORM ================= */}
					<form onSubmit={handleSubmit} className="relative space-y-6">
						{/* EMAIL */}
						<div>
							<label
								htmlFor="email"
								className="mb-2 block text-sm font-semibold text-slate-700"
							>
								Email
							</label>

							<div className="group/input relative">
								{/* Email Icon */}
								<div className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
									<svg
										className="h-5 w-5 text-slate-500 transition-colors duration-300 group-focus-within/input:text-violet-400"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={1.8}
											d="M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
										/>
									</svg>
								</div>

								<input
									id="email"
									type="email"
									placeholder="you@example.com"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
									className="w-full rounded-2xl border border-slate-200 bg-panel py-3.5 pl-12 pr-4 text-sm text-heading outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-indigo-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
								/>
							</div>
						</div>

						{/* ERROR */}
						{error && <FormError error={error}></FormError>}

						{/* SUCCESS */}
						{success && <FormSuccess success={success}></FormSuccess>}

						{/* ================= SUBMIT ================= */}
						<button
							type="submit"
							className="group/btn w-full rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-700 active:translate-y-0"
						>
							<span className="flex items-center justify-center gap-2">
								Send Reset Link
								<span className="transition-transform duration-300 group-hover/btn:translate-x-1">
									→
								</span>
							</span>
						</button>
					</form>

					{/* ================= BACK TO LOGIN ================= */}
					<div className="relative mt-8">
						<div className="mb-6 flex items-center gap-4">
							<div className="h-px flex-1 bg-white/10" />

							<span className="text-xs text-slate-600">
								Remember your password?
							</span>

							<div className="h-px flex-1 bg-white/10" />
						</div>

						<div className="text-center">
							<Link
								to="/login"
								className="group inline-flex items-center gap-2 text-sm font-semibold text-violet-400 transition-colors duration-300 hover:text-violet-300"
							>
								<span className="transition-transform duration-300 group-hover:-translate-x-1">
									←
								</span>
								Back to Login
							</Link>
						</div>
					</div>
				</div>

				{/* Bottom Text */}
				<p className="mt-6 text-center text-xs text-slate-600">
					Assessly • Learn smarter with AI
				</p>
			</div>
		</main>
	);
}

export default ForgotPassword;
