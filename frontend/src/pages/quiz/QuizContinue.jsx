import { useContext, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import AuthContext from '../../context/AuthContext.js';
import QuizReady from '../../components/quiz/QuizReady.jsx';

function QuizContinue() {
	const { quizId } = useParams();
	return <QuizEntry key={quizId} quizId={quizId} />;
}

function QuizEntry({ quizId }) {
	const { setUser } = useContext(AuthContext);
	const [quiz, setQuiz] = useState(null);
	const [destination, setDestination] = useState(null);
	const [error, setError] = useState('');

	useEffect(() => {
		const controller = new AbortController();
		const options = { credentials: 'include', signal: controller.signal };
		const api = `${import.meta.env.VITE_BACKEND_BASE_URL}/quizzes/${quizId}`;

		async function load() {
			if (!/^[a-f0-9]{24}$/i.test(quizId)) throw new Error('Invalid quiz link.');
			const response = await fetch(api, options);
			if (response.status === 401) return setUser(null);
			if (!response.ok) throw new Error('Quiz unavailable. Check that you signed in with the right account.');
			const data = await response.json();

			// Reading the email link must never create a timed attempt.
			const current = await fetch(api + '/attempt', options);
			if (current.status === 401) return setUser(null);
			if (current.status === 404) return setQuiz(data.quiz);
			if (!current.ok) throw new Error('Could not check your attempt. Please try again.');

			const { attempt } = await current.json();
			const step = attempt.status === 'IN_PROGRESS' ? 'attempt' : 'result';
			setDestination(`/quiz/${quizId}/${step}`);
		}

		load().catch(err => {
			if (!controller.signal.aborted) setError(err.message);
		});
		return () => controller.abort();
	}, [quizId, setUser]);

	if (destination) return <Navigate to={destination} replace />;
	return (
		<main className="grid min-h-[calc(100dvh-var(--nav-height))] place-items-center bg-canvas px-5 py-10 text-heading">
			<div className="w-full max-w-2xl text-center">
				{error ? (
					<div role="alert">
						<p>{error}</p>
						<Link className="mt-4 inline-block font-bold text-accent" to="/dashboard/quizzes">My Quizzes</Link>
					</div>
				) : quiz ? <QuizReady quiz={quiz} buttonLabel="Continue" /> : <p role="status">Checking your quiz…</p>}
			</div>
		</main>
	);
}

export default QuizContinue;
