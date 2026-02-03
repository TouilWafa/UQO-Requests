import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/dashboard/DashboardPage.jsx";
import RequestDetail from "./pages/requests/RequestDetailPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/demandes/:id" element={<RequestDetail />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
