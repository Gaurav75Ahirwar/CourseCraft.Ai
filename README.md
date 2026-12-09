<div align="center">

<img src="client/public/logo-full.png" alt="CourseCraft.ai logo" width="120" />

# CourseCraft.ai

**Learn anything with just a text.** Describe a topic, and CourseCraft builds a structured course around you: modules, lessons, videos, quizzes, PDFs and Hinglish audio.

[![CI](https://github.com/Gaurav75Ahirwar/CourseCraft.Ai/actions/workflows/ci.yml/badge.svg)](https://github.com/Gaurav75Ahirwar/CourseCraft.Ai/actions/workflows/ci.yml)

**[Live app](https://course-craft-ai-phi.vercel.app)** · **[Demo video (5 min)](https://drive.google.com/drive/folders/1kyhuZkE2MtyiT_kgGH9qHQlBaYAQ_w8X)** · **[API health check](https://coursecraft-ai-prvz/health)**

</div>

> The free Render server sleeps when idle, so the first request after a pause can take about a minute.

## Screenshots

| Landing page                                  | Sign up (Auth0, branded)                    |
| --------------------------------------------- | ------------------------------------------- |
| ![Landing page](docs/screenshots/landing.png) | ![Sign up page](docs/screenshots/login.png) |

| Dashboard                                    | Learning calendar and streaks (dark mode)           |
| -------------------------------------------- | --------------------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Learning calendar](docs/screenshots/calendar.png) |

| Course overview                             | Lesson with video and quiz                  |
| ------------------------------------------- | ------------------------------------------- |
| ![Course page](docs/screenshots/course.png) | ![Lesson page](docs/screenshots/lesson.png) |

| Hinglish audio player                       | Courses, with download as ZIP                 |
| ------------------------------------------- | --------------------------------------------- |
| ![Audio player](docs/screenshots/audio.png) | ![Courses page](docs/screenshots/courses.png) |

## Features

- **Prompt to course.** Write a free-form request such as "I want to learn Node.js and build a REST API. I know JavaScript basics." Gemini extracts your topic, level, goals and prior knowledge, asks follow-up questions only when something required is missing, and generates a course of 6 modules with 5 lessons each.
- **Rich lessons, generated on demand.** Every lesson has learning objectives, key topics, structured content (headings, paragraphs, code), a recommended video, 4 to 5 quiz questions with explanations, and suggested reading. Lessons are generated the first time they are opened, and the next one is prepared in the background so "Next" feels instant.
- **Videos.** The lesson's video search phrase is resolved to an embeddable YouTube video on the server, with a cache and clear error handling.
- **Download as PDF or ZIP.** Download one lesson as a PDF, or a whole module or course as a ZIP of lesson PDFs. If some lessons have not been generated yet, you choose to download only the ready ones or generate the rest first, with progress and cancel.
- **Hinglish audio.** Gemini rewrites a lesson as spoken Hinglish and a Gemini text-to-speech model reads it aloud, with a player you can seek, and a download as one `.wav` file (also available from the lesson menu).
- **Learning calendar.** A month view shades the days you read lessons, with your current streak, longest streak, and a reading history grouped by day.
- **Secure login.** Auth0 handles sign-up and login, with a branded login page. Every course belongs to its owner, and the API checks ownership on every request.
- **Progress tracking.** Mark lessons as read, see progress bars on the sidebar, course page and dashboard, and pick up where you left off with Start, Resume or Review.
- **Manage your courses.** Rename or delete courses, modules and lessons from action menus. Search your courses.
- **Personal touches.** Usernames with initial-letter avatars, dark mode, and a layout that works on phones and desktops.

## How it works

```
your text ─► POST /api/generate/plan
              Gemini extracts topic, level, goals, prior knowledge ...
              missing topic or level? ─► follow-up question (fixed options)
                        │
                        ▼
             POST /api/generate/course
              Gemini writes the outline (6 modules x 5 lessons)
              saved as Course ─► Modules ─► Lessons (empty)
                        │
                        ▼
   open a lesson ─► POST /api/generate/lessons/:id
              Gemini writes objectives, key topics, content blocks and a quiz
              saved on the lesson; the next lesson is prefetched in the background
```

**Design notes**

- **Structured output.** Every Gemini call uses a response schema, and the results are validated and cleaned before they are saved (for example, malformed quiz items are dropped).
- **Resilience.** Gemini calls retry with exponential backoff and fall back to the next model in a configurable list when a model is overloaded or out of quota. Duplicate requests for the same lesson share one generation.
- **Cost control.** Lessons are generated on demand and then reused. The Hinglish script is saved once per lesson, and video lookups are cached for 30 days.
- **Security.** Tokens are verified on every API call, other people's data returns 404, CORS is limited to the website's address, and API keys never leave the server.

## Tech stack

| Area        | Technology                                                              |
| ----------- | ----------------------------------------------------------------------- |
| Frontend    | React 19, Vite, Tailwind CSS 4, React Router                            |
| Backend     | Node.js, Express 5                                                      |
| Database    | MongoDB Atlas with Mongoose                                             |
| AI          | Google Gemini (`@google/genai`): structured JSON output, text-to-speech |
| Video       | YouTube Data API v3                                                     |
| Auth        | Auth0 (React SDK on the client, JWT validation on the API)              |
| PDF and ZIP | html2canvas-pro, jsPDF, fflate                                          |
| Hosting     | Render (API), Vercel (client)                                           |
| CI          | GitHub Actions                                                          |

## Project structure

```
.
├─ client/                      React app (Vite)
│  └─ src/
│     ├─ components/
│     │  ├─ ui/                 buttons, dialogs, menus, icons
│     │  ├─ layout/             layout and sidebar navigation
│     │  ├─ auth/               auth gate, username dialog
│     │  ├─ dashboard/          prompt bar, continue card, course carousel, calendar
│     │  ├─ course/             course cards, lists and menus
│     │  ├─ lesson/             lesson renderer, blocks, audio player
│     │  └─ export/             PDF, ZIP and audio download
│     ├─ pages/                 Home, Courses, Course, Lesson, User
│     ├─ context/  hooks/       theme, profile, course sync
│     └─ utils/                 API client, progress and calendar helpers, export engine
├─ server/                      Express API
│  ├─ routes/  controllers/     endpoints and their logic
│  ├─ services/                 Gemini, planning, text-to-speech, YouTube
│  ├─ middlewares/              auth, ownership, error handling
│  ├─ models/                   User, Course, Module, Lesson, VideoCache
│  └─ scripts/                  manual test scripts
├─ brand/                       source logo
├─ docs/screenshots/            images used in this README
└─ .github/workflows/ci.yml     build and lint on every push and pull request
```

## API overview

All endpoints except `/health` require a valid Auth0 access token (`Authorization: Bearer <token>`).

| Method and path                                              | Purpose                                     |
| ------------------------------------------------------------ | ------------------------------------------- |
| `GET /health`                                                | Health check                                |
| `POST /api/generate/plan`                                    | Extract course details from a message       |
| `POST /api/generate/answer`                                  | Answer a follow-up question                 |
| `POST /api/generate/course`                                  | Generate and save a course outline          |
| `POST /api/generate/lessons/:id`                             | Generate a lesson (or return the saved one) |
| `GET POST /api/courses`, `GET PATCH DELETE /api/courses/:id` | Courses                                     |
| `POST /api/modules`, `GET PATCH DELETE /api/modules/:id`     | Modules                                     |
| `POST /api/lessons`, `GET PATCH DELETE /api/lessons/:id`     | Lessons (including read status)             |
| `GET PUT /api/me`                                            | Profile and username                        |
| `GET /api/activity`                                          | Lessons the user has read, for the calendar |
| `GET /api/youtube?query=`                                    | Find an embeddable video                    |
| `POST /api/audio/lessons/:id/script`                         | Hinglish script for a lesson                |
| `GET /api/audio/lessons/:id/parts/:index`                    | One part of the speech, as WAV              |

## Run it locally

**You need:** Node.js 20 or newer, a MongoDB database (a free Atlas cluster works), a Gemini API key, a YouTube Data API key, and an Auth0 account.

1. **Clone and install**
   ```bash
   git clone https://github.com/Gaurav75Ahirwar/CourseCraft.Ai.git
   cd CourseCraft.Ai
   cd server && npm install
   cd ../client && npm install
   ```
2. **Set up Auth0.** Create a Single Page Application and an API (any identifier, such as `https://coursecraft-api`). Add `http://localhost:5173` to the application's Allowed Callback URLs, Allowed Logout URLs and Allowed Web Origins. Authorize the application on the API, and enable Allow Offline Access on the API.
3. **Environment files.** Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env.local`, then fill in the values (tables below).
4. **Start both apps**
   ```bash
   # terminal 1
   cd server && npm start
   # terminal 2
   cd client && npm run dev
   ```
   Open http://localhost:5173.

### Server environment variables

| Variable            | Description                                                  |
| ------------------- | ------------------------------------------------------------ |
| `MONGODB_URI`       | MongoDB connection string                                    |
| `GEMINI_API_KEY`    | Gemini API key                                               |
| `GEMINI_MODELS`     | Comma-separated Gemini models for text, tried in order       |
| `GEMINI_TTS_MODELS` | Comma-separated Gemini models for speech, tried in order     |
| `TTS_VOICE`         | Optional voice name for the audio (default `Kore`)           |
| `AUTH0_ISSUER`      | `https://YOUR-TENANT.auth0.com/` (with the trailing slash)   |
| `AUTH0_AUDIENCE`    | The API identifier from Auth0                                |
| `YOUTUBE_API_KEY`   | YouTube Data API v3 key                                      |
| `CLIENT_URL`        | Website address(es) allowed to call the API, comma-separated |

### Client environment variables

| Variable               | Description                                       |
| ---------------------- | ------------------------------------------------- |
| `VITE_API_URL`         | The API address (`http://localhost:5000` locally) |
| `VITE_AUTH0_DOMAIN`    | Auth0 domain, without `https://`                  |
| `VITE_AUTH0_CLIENT_ID` | Auth0 application client ID                       |
| `VITE_AUTH0_AUDIENCE`  | The API identifier from Auth0                     |

## Deployment

- **API on Render:** a Web Service with root directory `server`, build `npm install`, start `npm start`, health check `/health`. Choose a region where the Gemini API is available (the US worked; Singapore was rejected). Set the server variables above, without quotes.
- **Client on Vercel:** root directory `client`, with the four `VITE_` variables. `client/vercel.json` rewrites every path to `index.html` so deep links work.
- **Auth0:** add the Vercel address to the application's callback, logout and web-origin lists.
- **Atlas:** allow network access from anywhere, since Render's free servers have no fixed address.

Pushes to `main` redeploy both services automatically, and GitHub Actions builds and lints every push and pull request.

## Known limitations

- The free Render server sleeps after about 15 minutes without traffic.
- Gemini's free quota can run out; the app falls back to other configured models and shows clear messages.
- PDFs are built from images of the page (the approach in the project brief), so their text cannot be selected.
- Lesson links use positions (`/courses/:courseId/module/:moduleIndex/lesson/:lessonIndex`), so deleting a lesson shifts the numbers of later ones.
- Hinglish audio is generated on demand and not stored, so it takes a few seconds to start.

## Ideas for later

- Automated tests for the planning, quiz-validation and export logic
- Profile pictures, more audio languages, and a "doubt solving" assistant inside lessons

## Acknowledgements

Built as part of the Text-to-Learn: AI-Powered Course Generator challenge.
