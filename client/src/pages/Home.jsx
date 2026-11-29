import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import PromptForm from "../components/PromptForm";
import QuestionCard from "../components/QuestionCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import CourseList from "../components/CourseList";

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
    <div className="mx-auto max-w-2xl">
      <h2 className="text-3xl font-bold">Learn anything with just a text</h2>
      <p className="mt-2 text-slate-600">
        Describe what you want to learn. Add your level, goals or prior
        knowledge if you like.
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

      {!loading && <CourseList />}
    </div>
  );
}
