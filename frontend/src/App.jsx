import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./Layout";
import { useAuth } from "./contexts/AuthContext";
import { useAuthErrorHandler } from "./hooks/useAuthErrorHandler.js";
import DashboardPage from "./pages/dashboard/DashboardPage.jsx";
import GestionDashboardPage from "./pages/dashboard/GestionDashboardPage.jsx";
import Login from "./pages/Login/Login.jsx";
import Home from "./pages/home/home.jsx";
import Inscription from "./pages/inscription/Inscription.jsx";
import ProfilePage from "./pages/profile/ProfilePage.jsx";
import CreateRequestPage from "./pages/requests/CreateRequestPage.jsx";
import EditRequestPage from "./pages/requests/EditRequestPage.jsx";
import RequestDetail from "./pages/requests/RequestDetailPage.jsx";
import GestionRequestDetail from "./pages/requests/GestionRequestDetailPage.jsx";

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "#f4f5fb",
        fontFamily: "system-ui, sans-serif",
        color: "#6b7280",
        fontSize: "14px",
        gap: "10px",
      }}>
        <span className="app-spinner" />
        Chargement…
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function ManagerRoute({ children }) {
  const { isAuthenticated, isLoading, currentUser } = useAuth();

  if (isLoading) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "#f4f5fb",
        fontFamily: "system-ui, sans-serif",
        color: "#6b7280",
        fontSize: "14px",
        gap: "10px",
      }}>
        <span className="app-spinner" />
        Chargement…
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const isManager = ["GESTIONNAIRE", "ADMIN"].includes(
    String(currentUser?.role || "").toUpperCase()
  );
  if (!isManager) return <Navigate to="/dashboard" replace />;

  return children;
}

export default function App() {
  useAuthErrorHandler();

  return (
    <>
      <style>{`
        .app-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid #e5e7eb;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/inscription" element={<Inscription />} />

        {/* Utilisateur routes */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Layout><DashboardPage /></Layout></ProtectedRoute>}
        />

        {/* Gestionnaire routes */}
        <Route
          path="/gestion/demandes"
          element={<ManagerRoute><Layout><GestionDashboardPage /></Layout></ManagerRoute>}
        />
        <Route
          path="/gestion/demandes/:id"
          element={<ManagerRoute><Layout><GestionRequestDetail /></Layout></ManagerRoute>}
        />

        {/* Shared protected routes */}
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
    </>
  );
}