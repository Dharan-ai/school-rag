import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import StudentClassPickerPage from "./pages/StudentClassPickerPage";
import StudentLoginPage from "./pages/StudentLoginPage";
import TeacherLoginPage from "./pages/TeacherLoginPage";
import ClassroomPickerPage from "./pages/ClassroomPickerPage";
import ClassroomPage from "./pages/ClassroomPage";

function loadAuth() {
  try {
    return JSON.parse(localStorage.getItem("school_rag_auth") || "null");
  } catch {
    return null;
  }
}

export default function App() {
  const [auth, setAuth] = useState(loadAuth); // { password, role } | null

  function handleLogin(password, role) {
    const next = { password, role };
    localStorage.setItem("school_rag_auth", JSON.stringify(next));
    setAuth(next);
  }

  function RequireAuth({ children }) {
    if (!auth) return <Navigate to="/" replace />;
    return children;
  }

  function RequireTeacher({ children }) {
    if (!auth) return <Navigate to="/" replace />;
    if (auth.role !== "teacher") return <Navigate to="/student" replace />;
    return children;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/student" element={<StudentClassPickerPage />} />
        <Route path="/student/login/:standard" element={<StudentLoginPage onLogin={handleLogin} />} />
        <Route path="/teacher/login" element={<TeacherLoginPage onLogin={handleLogin} />} />
        <Route
          path="/classroom"
          element={
            <RequireTeacher>
              <ClassroomPickerPage password={auth?.password} />
            </RequireTeacher>
          }
        />
        <Route
          path="/classroom/:standard"
          element={
            <RequireAuth>
              <ClassroomPage password={auth?.password} role={auth?.role} />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
