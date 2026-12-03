import { Routes, Route } from "react-router-dom";
import AuthGate from "./components/auth/AuthGate";
import RequireAuth from "./components/auth/RequireAuth";
import UsernameGate from "./components/auth/UsernameGate";
import Layout from "./components/layout/Layout";
import AuthRedirect from "./pages/AuthRedirect";
import Home from "./pages/Home";
import Courses from "./pages/Courses";
import Course from "./pages/Course";
import Lesson from "./pages/Lesson";
import User from "./pages/User";
import { ProfileProvider } from "./context/ProfileProvider";

export default function App() {
  return (
    <AuthGate>
      <ProfileProvider>
        <UsernameGate>
          <Routes>
            <Route path="login" element={<AuthRedirect />} />
            <Route path="signup" element={<AuthRedirect signup />} />

            <Route element={<Layout />}>
              <Route index element={<Home />} />

              <Route element={<RequireAuth />}>
                <Route path="courses" element={<Courses />} />
                <Route path="courses/:courseId" element={<Course />} />
                <Route
                  path="courses/:courseId/module/:moduleIndex/lesson/:lessonIndex"
                  element={<Lesson />}
                />
                <Route path="user" element={<User />} />
              </Route>
            </Route>
          </Routes>
        </UsernameGate>
      </ProfileProvider>
    </AuthGate>
  );
}
