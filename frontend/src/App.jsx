import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./Layout";
import { useAuth } from "./contexts/AuthContext";
import { useAuthErrorHandler } from "./hooks/useAuthErrorHandler.js";
import Dashboard from "./pages/dashboard/DashboardPage.jsx";
import Login from "./pages/Login.jsx";
import Home from "./pages/home/home.jsx";
import Inscription from "./pages/inscription/Inscription.jsx";
import ProfilePage from "./pages/profile/ProfilePage.jsx";
import CreateRequestPage from "./pages/requests/CreateRequestPage.jsx";
import EditRequestPage from "./pages/requests/EditRequestPage.jsx";
import RequestDetail from "./pages/requests/RequestDetailPage.jsx";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  useAuthErrorHandler();

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/inscription" element={<Inscription />} />

      <Route
        path="/dashboard"
        element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>}
      />
      <Route
        path="/gestion/demandes"
        element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>}
      />
      <Route
        path="/profil"
        element={<ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/demandes/nouvelle"
        element={<ProtectedRoute><Layout><CreateRequestPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/demandes/:id"
        element={<ProtectedRoute><Layout><RequestDetail /></Layout></ProtectedRoute>}
      />
      <Route
        path="/demandes/:id/modifier"
        element={<ProtectedRoute><Layout><EditRequestPage /></Layout></ProtectedRoute>}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
