export default function QuizNavigation({
	isLastQuestion,
	selectedOption,
	onContinue,
	saving,
}) {
	return (
		<div className="flex items-center justify-between gap-3">
			<span className="text-sm font-medium text-slate-600" role="status">
				{saving
					? 'Saving…'
					: selectedOption === null
						? 'Select an answer'
						: `Selected ${String.fromCharCode(65 + selectedOption)}`}
			</span>
			<button
				type="button"
				disabled={saving || selectedOption === null}
				onClick={onContinue}
				className="shrink-0 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
			>
				{isLastQuestion ? 'Submit Quiz' : 'Next →'}
			</button>
		</div>
	);
}
