import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { api } from "../utils/api";
import PromptForm from "../components/PromptForm";
import QuestionCard from "../components/QuestionCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import CourseList from "../components/CourseList";
import ContinueCard from "../components/ContinueCard";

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

  const promptArea = (
    <div
      className={isAuthenticated ? "mt-6" : "mt-8 w-full max-w-xl text-left"}
    >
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
        <PromptForm
          onSubmit={handlePrompt}
          initialText={savedPrompt}
          submitLabel={isAuthenticated ? undefined : "Log in to generate"}
          compact={!isAuthenticated}
        />
      )}
      <ErrorMessage message={error} />
    </div>
  );

  // Logged out: a centered landing view
  if (!isAuthenticated) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl flex-col items-center justify-center text-center">
        <h2 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
          Learn anything with just a text
        </h2>
        <p className="mt-3 max-w-md text-muted">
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

        {promptArea}

        <p className="mt-4 text-xs text-muted">
          Log in or create a free account to generate your course. What you
          typed is kept while you log in.
        </p>
      </div>
    );
  }

  // Logged in: the dashboard starts at the top
  return (
    <div className="mx-auto max-w-5xl space-y-12">
      <section className="max-w-3xl">
        <h2 className="text-3xl font-bold tracking-tight">
          What do you want to learn?
        </h2>
        <p className="mt-2 text-muted">
          Describe a topic. Add your level, goals or prior knowledge if you
          like, and we will build the course around you.
        </p>
        {promptArea}
      </section>

      {!loading && (
        <>
          <ContinueCard />
          <CourseList limit={3} title="Recent courses" />
        </>
      )}
    </div>
  );
}
