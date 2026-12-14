function QuizTimer({ timeLeft }) {
  const isUrgent = timeLeft <= 10;
  return (
    <div className={`rounded-2xl border px-4 py-2 transition ${isUrgent ? "border-red-200 bg-red-50 text-red-ink animate-pulse" : "border-slate-200 bg-panel text-heading"}`}>

      <p className={`text-xs font-semibold ${isUrgent ? "text-red-ink" : "text-slate-500"}`}>
        Time Left
      </p>

      <p className="text-lg font-black">
        {timeLeft}s
      </p>

    </div>
  );
}

export default QuizTimer;