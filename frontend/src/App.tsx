import { Routes, Route } from 'react-router-dom';
import Signup from "./pages/Signup";

// Composants simples (peuvent être déplacés dans des fichiers séparés)
function Accueil() {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Accueil</h1>
      <p>Ceic est une page d'accueil provisoire.</p>
    </div>
  );
}

function Dashboard() {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Dashboard</h1>
      <p>Espace utilisateur sécurisé.</p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Accueil />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

export default App;
