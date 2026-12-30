export default function QuizTimer({ timeLeft, duration }) {
	const urgent = timeLeft <= 10;
	const clock = [Math.floor(timeLeft / 60), timeLeft % 60]
		.map((value) => String(value).padStart(2, '0'))
		.join(':');
	return (
		<div
			role="timer"
			aria-label="Time left"
			className={`flex shrink-0 items-center gap-2 rounded-2xl border px-3 py-2 ${
				urgent
					? 'border-red-200 bg-red-50 text-red-ink'
					: 'border-indigo-200 bg-indigo-50 text-accent'
			}`}
		>
			<svg
				aria-hidden="true"
				viewBox="0 0 36 36"
				className="size-8 -rotate-90"
				fill="none"
				stroke="currentColor"
				strokeWidth="3"
			>
				<circle cx="18" cy="18" r="15" opacity=".18" />
				<circle
					cx="18"
					cy="18"
					r="15"
					pathLength="100"
					strokeLinecap="round"
					strokeDasharray="100"
					strokeDashoffset={100 - (timeLeft / duration) * 100}
				/>
			</svg>
			<div>
				<span className="block text-[10px] font-bold uppercase tracking-wider">
					Time left
				</span>
				<span className="block text-xl font-black leading-5 tabular-nums">
					{clock}
				</span>
			</div>
		</div>
	);
}
