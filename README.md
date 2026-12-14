# Assessly | Online Assessment Platform

Assessly turns a topic into a timed, 10-question practice quiz. Choose a difficulty and a time per question, then review your answers and track your scores across attempts.

[Demo](https://online-assessment-platform-nu.vercel.app/) · [Architecture diagram](https://gitdiagram.com/papu9679/online-assessment-platform?utm_source=readme&utm_medium=badge)

## What you can do

- **Generate a quiz.** Pick Easy, Medium, or Hard and allow 20–60 seconds per question. The backend tries Gemini, Omnix, and then FreeModel if earlier providers fail.
- **Start on your own schedule.** Once the quiz is saved, Assessly sends a confirmation with the quiz title, settings, AI model and a **Continue** link. A mail failure does not undo a saved quiz.
- **Review your progress.** Find past quizzes in My Quizzes, review answers and scores, and explore score trends and topics in Analytics.
- **Manage your account.** Sign up, sign in, update your profile, change your password or request a password reset by email. Switch between dark and light themes.
- **Monitor usage.** The admin dashboard shows user, quiz and attempt counts. Standard users can generate up to 10 quizzes, with a generation rate limit of two requests per minute per IP. Admins are exempt from both app limits. Provider quotas still apply.

### How the email link works

The link points to `/quiz/:quizId/continue`. Signed-out learners are directed to sign in first. The app checks the quiz against the signed-in account.

| Attempt state | Where the link goes |
| --- | --- |
| New | Quiz details. Press **Continue** in the app to start the timer. |
| In progress | Current attempt |
| Completed or expired | Results and answer review |

Attempts expire 24 hours after starting. Opening the email link alone does not start a new attempt.

## Run locally

Use Node.js 22.13+ or a newer supported LTS release, npm, MongoDB, a Brevo account, and credentials for the AI providers. The provider clients initialize when the backend starts.

From the repository root, install both sets of dependencies and copy the example configuration on a fresh checkout.

```sh
npm ci --prefix backend
npm ci --prefix frontend
cp backend/.env.example backend/.env
```

On Windows PowerShell, the copy command is `Copy-Item backend/.env.example backend/.env`. Keep existing local environment files if you already have them.

### Backend configuration

Fill in `backend/.env`. Keep secrets on the server and out of Git.

| Variable | Local value or purpose |
| --- | --- |
| `PORT` | `3000` |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/assessly` or your MongoDB connection string |
| `JWT_SECRET_KEY` | A long, randomly generated signing secret |
| `FRONTEND_BASE_URL` | `http://localhost:5173` for CORS and email links |
| `BREVO_API_KEY` | Backend-only Brevo API key |
| `EMAIL_FROM` | Verified sender address only |
| `EMAIL_FROM_NAME` | Display name, defaults to `Assessly` |
| `GEMINI_API_KEY` | Google Gemini |
| `OMNIX_API_KEY` | Omnix agent |
| `FREEMODEL_API_KEY` | FreeModel via the OpenAI-compatible client |

### Email on Render

1. In Brevo, verify a sender under **Settings → Senders, Domains, IPs → Senders**. Use its plain email address for `EMAIL_FROM` and display name for `EMAIL_FROM_NAME`.
2. Create a Brevo API key and set `BREVO_API_KEY`, `EMAIL_FROM` and `EMAIL_FROM_NAME` in the Render backend environment. For local development use backend/.env. Never expose the API key in frontend code.
3. Set `FRONTEND_BASE_URL` to the frontend origin without a trailing slash. Deploy the updated backend. Remove obsolete Brevo and SMTP credentials after switching.
4. Check the Brevo transactional logs for delivery status. An accepted request does not guarantee inbox delivery. Welcome and quiz messages are best effort. Password reset returns HTTP 503 if the send request fails.

### Frontend configuration

Create `frontend/.env` with the API base URL, including the `/api` suffix.

```dotenv
VITE_BACKEND_BASE_URL=http://localhost:3000/api
```

### Start the app

Run these commands in separate terminals from the repository root.

```sh
npm run dev --prefix backend
```

```sh
npm run dev --prefix frontend
```

Open [Assessly](http://localhost:5173) and check [API health](http://localhost:3000/). The API starts after MongoDB connects.

For deployment, use HTTPS and set the frontend origin and API URL to their public addresses. The frontend host must serve `index.html` for direct links such as `/quiz/:quizId/continue`. A localhost link only works on a device running the app.

## Code map

| Directory | Responsibility |
| --- | --- |
| `frontend/src/pages/` | Public, account, dashboard, admin and quiz screens |
| `frontend/src/components/` | Navigation, route guards, dashboard charts and quiz controls |
| `frontend/src/context/`, `frontend/src/styles/` | Session state and theme colors |
| `backend/src/routes/`, `controllers/`, `middlewares/` | Express routes, request handling, validation and access checks |
| `backend/src/models/` | MongoDB schemas for users, quizzes and attempts |
| `backend/src/services/`, `backend/src/emails/` | AI clients, provider fallback, Brevo over HTTPS and email templates |

The frontend uses React 19, React Router, Vite, Tailwind CSS and Recharts. The Node.js backend uses Express, Mongoose, bcrypt and JWTs in HTTP-only cookies.

## API reference

All paths below use the `/api` prefix. Include cookies on authenticated requests.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/auth/signup`, `/auth/login`, `/auth/logout` | Account and session management |
| POST | `/auth/forgot-password`, `/auth/reset-password/:token` | Password recovery |
| GET, PUT | `/user/profile` | Read or edit profile |
| PUT | `/user/change-password` | Change password |
| POST | `/user/profile-picture` | Upload a profile image |
| POST | `/quizzes/generate` | Generate and save a quiz |
| GET | `/quizzes`, `/quizzes/:quizId` | List personal quizzes or fetch one |
| GET, POST, PUT | `/quizzes/:quizId/attempt` | Read, start or update an attempt |
| POST | `/quizzes/:quizId/attempt/submit` | Submit an attempt for scoring |
| GET | `/dashboard/overview`, `/dashboard/analytics` | Personal statistics |
| GET | `/dashboard/admin-overview` | Admin statistics |

## Development checks

Run `npm run lint --prefix frontend` and `npm run build --prefix frontend`. Use `npm run preview --prefix frontend` to inspect the production build. Run `npm test --prefix backend` for offline email tests with mocked HTTP and database calls.

For an end-to-end check, generate a quiz with a test account, open its email link while signed out, sign in, and verify that the timer waits for **Continue**. Reopen the link during the attempt and after submission to check both destinations.
