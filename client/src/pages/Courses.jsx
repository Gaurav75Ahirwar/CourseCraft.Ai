import CourseList from "../components/CourseList";

export default function Courses() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Courses</h2>
      <CourseList title="All courses" />
    </div>
  );
}
