import { Routes, Route } from "react-router-dom";
import AuthGate from "./components/AuthGate";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Courses from "./pages/Courses";
import Course from "./pages/Course";
import Lesson from "./pages/Lesson";
import User from "./pages/User";

export default function App() {
  return (
    <AuthGate>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:courseId" element={<Course />} />
          <Route
            path="courses/:courseId/module/:moduleIndex/lesson/:lessonIndex"
            element={<Lesson />}
          />
          <Route path="user" element={<User />} />
        </Route>
      </Routes>
    </AuthGate>
  );
}
