function QuestionCard({ question, selectedOption, onSelectOption, disabled }) {
	return (
		<div className="rounded-4xl border border-slate-200 bg-panel p-4 wrap-anywhere sm:p-6">
			<div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-accent">
				<span className="h-2 w-2 rounded-full bg-indigo-500" />
				Choose one answer
			</div>

			<h2 className="text-lg font-bold leading-snug text-heading sm:text-xl">
				{question.question}
			</h2>

			<div className="mt-4 space-y-2">
				{question.options.map((option, index) => {
					const selected = selectedOption === index;

					return (
						<button
							key={index}
							type="button"
							disabled={disabled}
							aria-pressed={selected}
							onClick={() => onSelectOption(index)}
							className={`flex w-full items-center gap-3
										rounded-2xl border px-3 py-2 text-left
										transition-all duration-200
					${
										selected
										? 'border-indigo-400 bg-indigo-50 shadow-lg shadow-indigo-500/10'
										: 'border-slate-200 bg-panel hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50/40'
								}
							`}
						>
							<span
								className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${selected ? 'border-indigo-300 bg-indigo-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-500'}`}
							>
								{String.fromCharCode(65 + index)}
							</span>

							<span
								className={`min-w-0 text-sm font-medium sm:text-base ${selected ? 'text-accent' : 'text-slate-700'}`}
							>
								{option}
							</span>
							{selected && (
								<span className="ml-auto flex shrink-0 h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
									✓
								</span>
							)}
						</button>
					);
				})}
			</div>
		</div>
	);
}

export default QuestionCard;
