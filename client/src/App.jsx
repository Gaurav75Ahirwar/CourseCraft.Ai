import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Course from "./pages/Course";
import Lesson from "./pages/Lesson";
import Courses from "./pages/Courses";
import User from "./pages/User";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        <Route path="user" element={<User />} />
        <Route path="courses/:courseId" element={<Course />} />
        <Route
          path="courses/:courseId/module/:moduleIndex/lesson/:lessonIndex"
          element={<Lesson />}
        />
      </Route>
    </Routes>
  );
}
