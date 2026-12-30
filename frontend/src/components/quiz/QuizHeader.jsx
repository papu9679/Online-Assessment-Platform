function QuizHeader({ title, difficulty }) {
	return (
		<div className="min-w-0">
			<p className="text-xs font-black uppercase tracking-[0.2em] text-accent">
				{difficulty}
			</p>

			<h1
				title={title}
				className="mt-1 truncate text-lg sm:text-xl font-black text-heading"
			>
				{title}
			</h1>
		</div>
	);
}

export default QuizHeader;
