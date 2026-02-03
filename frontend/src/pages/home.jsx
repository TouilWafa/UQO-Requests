function Home() {
  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h1>Debug Squad</h1>
      <p>Parcours utilisateur non authentifié :</p>
      <div style={{ margin: "2rem 0" }}>
        <a href="/inscription" style={{ margin: "1rem", padding: "1rem", background: "#3b82f6", color: "white", textDecoration: "none", borderRadius: "0.5rem" }}>
          S'inscrire
        </a>
        <a href="/connexion" style={{ margin: "1rem", padding: "1rem", background: "#6b7280", color: "white", textDecoration: "none", borderRadius: "0.5rem" }}>
          Se connecter
        </a>
      </div>
      <p><em>Non connecté → Accès limité au dashboard</em></p>
    </div>
  );
}

export default Home;
