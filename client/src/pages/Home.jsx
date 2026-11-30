import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import PromptForm from "../components/PromptForm";
import QuestionCard from "../components/QuestionCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import CourseList from "../components/CourseList";
import ContinueCard from "../components/ContinueCard";

export default function Home() {
  const navigate = useNavigate();
  const [planningState, setPlanningState] = useState(null);
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [error, setError] = useState("");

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

  const handlePrompt = (message) => run(() => api.plan(message, planningState));

  const handleAnswer = (answer) =>
    run(() => api.answer(planningState, question.field, answer));

  const reset = () => {
    setPlanningState(null);
    setQuestion(null);
    setError("");
  };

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

        <div className="mt-6">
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
            <PromptForm onSubmit={handlePrompt} />
          )}
          <ErrorMessage message={error} />
        </div>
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
