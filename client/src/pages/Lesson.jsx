import { useParams } from "react-router-dom";

export default function Lesson() {
  const { courseId, moduleIndex, lessonIndex } = useParams();
  return (
    <h2 className="text-2xl font-bold">
      Course {courseId} · Module {moduleIndex} · Lesson {lessonIndex}
    </h2>
  );
}
