import { useParams } from "react-router-dom";

export default function Course() {
  const { courseId } = useParams();
  return <h2 className="text-2xl font-bold">Course {courseId}</h2>;
}
