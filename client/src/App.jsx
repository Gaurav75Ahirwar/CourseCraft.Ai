import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Course from "./pages/Course";
import Lesson from "./pages/Lesson";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="courses/:courseId" element={<Course />} />
        <Route
          path="courses/:courseId/module/:moduleIndex/lesson/:lessonIndex"
          element={<Lesson />}
        />
      </Route>
    </Routes>
  );
}
