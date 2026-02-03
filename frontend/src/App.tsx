import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/dashboard/DashboardPage.jsx";
import RequestDetail from "./pages/requests/RequestDetailPage.jsx";

import Inscription from "./pages/inscription/Inscription.jsx";


export default function App() {
  return (
    <Routes>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/demandes/:id" element={<RequestDetail />} />
      
      <Route path="*" element={<Navigate to="/dashboard" replace />} />

      <Route path="/inscription" element={<Inscription />} />
    </Routes>
  );
}