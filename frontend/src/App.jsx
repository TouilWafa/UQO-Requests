import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/home/home.jsx";
import Login from "./pages/Login.jsx";
import Inscription from "./pages/inscription/Inscription.jsx";
import Dashboard from "./pages/dashboard/DashboardPage.jsx";
import RequestDetail from "./pages/requests/RequestDetailPage.jsx";
import Layout from "./Layout";
import { useAuth } from "./contexts/AuthContext";
import { useAuthErrorHandler } from "./hooks/useAuthErrorHandler.js";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  // Gère les erreurs d'authentification globales (401) → redirection login
  useAuthErrorHandler();

  return (
    <Routes>
      {/* HOME PREMIÈRE PAGE */}
      <Route path="/" element={<Home />} />
      
      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/inscription" element={<Inscription />} />  {/* U1.2 validation */}
      
      {/* Protected */}
      <Route
        path="/dashboard"
        element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>}
      />
      <Route
        path="/demandes/:id"
        element={<ProtectedRoute><Layout><RequestDetail /></Layout></ProtectedRoute>}
      />

      
      {/* Catch-all → Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
