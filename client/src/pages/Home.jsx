import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useDisplayName } from "../hooks/useDisplayName";
import { api } from "../utils/api";
import PromptForm from "../components/dashboard/PromptForm";
import PromptBar from "../components/dashboard/PromptBar";
import QuestionCard from "../components/dashboard/QuestionCard";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ErrorMessage from "../components/ui/ErrorMessage";
import ContinueCard from "../components/dashboard/ContinueCard";
import CourseCarousel from "../components/dashboard/CourseCarousel";
import LearningCalendar from "../components/dashboard/LearningCalendar";

const PENDING_KEY = "pendingPrompt";

const FEATURES = [
  "Tell us a topic and your level, and get a full course",
  "Lessons with examples, videos and quizzes",
  "Pick up exactly where you left off",
];

function readPending() {
  try {
    return sessionStorage.getItem(PENDING_KEY) ?? "";
  } catch {
    return "";
  }
}

export default function Home() {
  const { isAuthenticated, loginWithRedirect } = useAuth0();
  const name = useDisplayName();
  const navigate = useNavigate();
  const [planningState, setPlanningState] = useState(null);
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [error, setError] = useState("");

  // Text typed before logging in comes back after the login redirect
  const [savedPrompt] = useState(readPending);
  useEffect(() => {
    try {
      sessionStorage.removeItem(PENDING_KEY);
    } catch {
      // storage unavailable
    }
  }, []);

  const handleResult = async (result) => {
    setPlanningState(result.planningState);

    if (result.ready) {
      setLoadingText("Generating your course. This can take up to a minute...");
      const { course } = await api.generateCourse(result.planningState);
      navigate(`/courses/${course._id}`);
    } else {
      setQuestion(result.nextQuestion);
    }
  };

  const run = async (action) => {
    setError("");
    setLoading(true);
    setLoadingText("Understanding your request...");
    try {
      await handleResult(await action());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrompt = (message) => {
    if (!isAuthenticated) {
      try {
        sessionStorage.setItem(PENDING_KEY, message);
      } catch {
        // storage unavailable: the text just won't be restored
      }
      loginWithRedirect({ appState: { returnTo: "/" } });
      return;
    }
    run(() => api.plan(message, planningState));
  };

  const handleAnswer = (answer) =>
    run(() => api.answer(planningState, question.field, answer));

  const reset = () => {
    setPlanningState(null);
    setQuestion(null);
    setError("");
  };

  // Logged out: a centered landing view
  if (!isAuthenticated) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl flex-col items-center justify-center text-center">
        <img
          src="/logo-full.png"
          alt="CourseCraft.ai"
          width="96"
          height="96"
          className="mb-6 h-24 w-24"
        />
        <h2 className="text-balance text-4xl font-bold leading-tight tracking-tight md:text-5xl">
          Learn anything with just a text
        </h2>
        <p className="mt-3 max-w-md text-balance text-muted">
          Describe a topic and get a structured course built around you.
        </p>

        <ul className="mt-6 w-fit space-y-2 text-left text-sm text-muted">
          {FEATURES.map((f) => (
            <li key={f} className="flex gap-2">
              <span className="text-fg">✓</span>
              {f}
            </li>
          ))}
        </ul>

        <div className="mx-auto mt-6 w-full max-w-xl text-left">
          <PromptForm
            onSubmit={handlePrompt}
            initialText={savedPrompt}
            submitLabel="Log in to generate"
            compact
            hint="Enter to log in and generate"
          />
        </div>

        <p className="mt-4 text-xs text-muted">
          Log in or create a free account to generate your course. What you
          typed is kept while you log in.
        </p>
      </div>
    );
  }

  // Logged in: one centered column, with the prompt bar docked at the bottom
  return (
    <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-4xl flex-col gap-12 text-left">
      <header>
        <h2 className="text-balance text-4xl font-bold leading-tight tracking-tight md:text-5xl">
          {name ? (
            <>
              Welcome back, {name} <span aria-hidden="true">👋</span>
            </>
          ) : (
            "Welcome back"
          )}
        </h2>
        <p className="mt-3 max-w-md text-balance text-muted">
          Pick up where you left off, or describe something new to learn.
        </p>
      </header>

      <ContinueCard />
      <CourseCarousel />
      <LearningCalendar />

      <div className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto mt-auto w-full max-w-2xl text-left">
        <ErrorMessage message={error} />
        <div className="mt-3">
          {loading ? (
            <LoadingSpinner text={loadingText} />
          ) : question ? (
            <QuestionCard
              key={question.field}
              question={question}
              onAnswer={handleAnswer}
              onReset={reset}
            />
          ) : (
            <PromptBar onSubmit={handlePrompt} initialText={savedPrompt} />
          )}
        </div>
      </div>
    </div>
  );
}
