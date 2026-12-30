export function questionDeadline(attempt, duration) {
	// Only saving an answer updates an active attempt after creation.
	const start =
		attempt.currentQuestionIndex === 0 ? attempt.startedAt : attempt.updatedAt;
	const deadline = Date.parse(start) + duration * 1000;
	if (!Number.isFinite(deadline))
		throw new Error('Question start time is unavailable.');
	return Math.min(deadline, Date.parse(attempt.expiresAt));
}

export function secondsRemaining(deadline, duration, now = Date.now()) {
	return Math.max(0, Math.min(duration, Math.ceil((deadline - now) / 1000)));
}
