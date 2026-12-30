import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import QuizHeader from '../../components/quiz/QuizHeader.jsx';
import QuizProgress from '../../components/quiz/QuizProgress.jsx';
import QuizTimer from '../../components/quiz/QuizTimer.jsx';
import QuestionCard from '../../components/quiz/QuestionCard.jsx';
import QuizNavigation from '../../components/quiz/QuizNavigation.jsx';
import {
	questionDeadline,
	secondsRemaining,
} from '../../components/quiz/questionTime.js';

async function request(path, method = 'GET', body, signal) {
	const response = await fetch(path, {
		credentials: 'include',
		method,
		signal,
		headers: body ? { 'Content-Type': 'application/json' } : undefined,
		body: body && JSON.stringify(body),
	});
	const data = await response.json();
	if (!response.ok) {
		throw Object.assign(new Error(data.message || 'Could not load quiz.'), {
			status: response.status,
		});
	}
	return data;
}

async function loadAttempt(path, signal) {
	try {
		return await request(path, 'GET', undefined, signal);
	} catch (error) {
		if (error.status !== 404) throw error;
	}
	try {
		return await request(path, 'POST', undefined, signal);
	} catch (error) {
		if (error.status !== 409) throw error;
		return request(path, 'GET', undefined, signal);
	}
}

export default function QuizAttempt() {
	const { quizId } = useParams();
	return <AttemptPage key={quizId} quizId={quizId} />;
}

function AttemptPage({ quizId }) {
	const navigate = useNavigate();
	const [session, setSession] = useState(null);
	const [error, setError] = useState('');
	const api = `${import.meta.env.VITE_BACKEND_BASE_URL}/quizzes/${quizId}`;
	const path = api + '/attempt';
	const result = `/quiz/${quizId}/result`;

	useEffect(() => {
		const controller = new AbortController();
		const { signal } = controller;
		async function load() {
			const [{ quiz }, { attempt }] = await Promise.all([
				request(api, 'GET', undefined, signal),
				loadAttempt(path, signal),
			]);
			if (signal.aborted) return;
			if (attempt.status !== 'IN_PROGRESS')
				return navigate(result, { replace: true });
			// A reload can happen between saving the final answer and submitting.
			if (attempt.currentQuestionIndex >= quiz.questions.length) {
				await request(path + '/submit', 'POST', undefined, signal);
				if (!signal.aborted) navigate(result, { replace: true });
				return;
			}
			setSession({
				quiz,
				attempt,
				deadline: questionDeadline(attempt, quiz.questionTimer),
			});
		}
		load().catch((err) => {
			if (!signal.aborted) setError(err.message);
		});
		return () => controller.abort();
	}, [api, path, result, navigate]);

	if (!session)
		return (
			<main className="grid min-h-[calc(100dvh_-_var(--nav-height))] place-items-center bg-canvas p-5 text-center">
				{error ? (
					<div role="alert">
						<p className="text-red-ink">{error}</p>
						<button
							className="mt-4 font-bold text-accent"
							onClick={() => window.location.reload()}
						>
							Retry
						</button>
					</div>
				) : (
					<p role="status" className="text-slate-600">
						Loading quiz…
					</p>
				)}
			</main>
		);

	return (
		<TimedQuestion
			key={session.attempt.currentQuestionIndex}
			{...session}
			path={path}
			result={result}
			onAdvance={setSession}
		/>
	);
}

function TimedQuestion({ quiz, attempt, deadline, path, result, onAdvance }) {
	const navigate = useNavigate();
	const index = attempt.currentQuestionIndex;
	const total = quiz.questions.length;
	const duration = quiz.questionTimer;
	const [remaining, setRemaining] = useState(() =>
		secondsRemaining(deadline, duration),
	);
	const [selected, setSelected] = useState(null);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState('');
	const busy = useRef(false);
	const expired = remaining === 0;

	async function advance(option) {
		if (busy.current) return;
		busy.current = true;
		setSaving(true);
		try {
			const { attempt: next } = await request(path, 'PUT', {
				questionIndex: index,
				selectedOption: secondsRemaining(deadline, duration) ? option : null,
			});
			if (next.currentQuestionIndex >= total) {
				await request(path + '/submit', 'POST');
				navigate(result, { replace: true });
			} else {
				onAdvance({
					quiz,
					attempt: next,
					deadline: questionDeadline(next, duration),
				});
			}
		} catch (err) {
			setError(err.message);
			setSaving(false);
		}
	}

	const timeUp = useEffectEvent(() => advance(null));
	useEffect(() => {
		let timer;
		function tick() {
			clearTimeout(timer);
			const now = Date.now();
			const left = secondsRemaining(deadline, duration, now);
			setRemaining(left);
			if (!left) {
				timeUp();
				return;
			}
			const untilChange = deadline - now - (left - 1) * 1000;
			timer = setTimeout(tick, Math.min(1000, untilChange));
		}
		tick();
		document.addEventListener('visibilitychange', tick);
		window.addEventListener('pageshow', tick);
		return () => {
			clearTimeout(timer);
			document.removeEventListener('visibilitychange', tick);
			window.removeEventListener('pageshow', tick);
		};
	}, [deadline, duration]);

	return (
		<main className="mx-auto flex h-[calc(100dvh_-_var(--nav-height))] max-w-4xl flex-col px-4 text-heading sm:px-8">
			<header className="shrink-0 py-3 sm:py-4">
				<div className="mb-3 flex items-center justify-between gap-3">
					<QuizHeader title={quiz.title} difficulty={quiz.difficulty} />
					<QuizTimer timeLeft={remaining} duration={duration} />
				</div>
				<QuizProgress currentQuestionIndex={index} totalQuestions={total} />
			</header>
			<section
				aria-label={`Question ${index + 1}`}
				className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-3xl"
			>
				<QuestionCard
					question={quiz.questions[index]}
					selectedOption={selected}
					onSelectOption={setSelected}
					disabled={saving || expired || !!error}
				/>
			</section>
			<footer className="shrink-0 py-3 sm:py-4">
				{error ? (
					<div
						role="alert"
						className="flex items-center justify-between gap-3 text-sm"
					>
						<span className="text-red-ink">{error}</span>
						<button
							onClick={() => window.location.reload()}
							className="font-bold text-accent"
						>
							Reload
						</button>
					</div>
				) : (
					<QuizNavigation
						isLastQuestion={index === total - 1}
						selectedOption={selected}
						onContinue={() => advance(selected)}
						saving={saving || expired}
					/>
				)}
			</footer>
		</main>
	);
}
