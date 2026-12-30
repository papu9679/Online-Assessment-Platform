function QuizProgress({ currentQuestionIndex, totalQuestions }) {
	const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

	return (
		<div>
			<div className="mb-1.5 flex justify-between text-xs">
				<span className="font-semibold text-slate-600">
					Question {currentQuestionIndex + 1} of {totalQuestions}
				</span>

				<span className="font-bold text-accent">{Math.round(progress)}%</span>
			</div>

			<div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
				<div
					className="h-full rounded-full bg-linear-to-r from-indigo-600 to-orange-400 transition-all duration-500"
					style={{
						width: `${progress}%`,
					}}
				/>
			</div>
		</div>
	);
}

export default QuizProgress;
