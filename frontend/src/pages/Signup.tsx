import { useState } from 'react';
import { Link } from 'react-router-dom';

interface FormData {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  confirmPassword: string;
}

function Signup() {
  const [formData, setFormData] = useState<FormData>({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Regex standards (OWASP / RFC simplifiée)
  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePassword = (password: string) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/.test(password);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors([]);
    setServerError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: string[] = [];

    if (formData.nom.trim().length < 2)
      newErrors.push('Nom trop court (min 2 caractères)');
    if (formData.prenom.trim().length < 2)
      newErrors.push('Prénom trop court (min 2 caractères)');

    if (!formData.email || !validateEmail(formData.email))
      newErrors.push('Email invalide');

    if (!validatePassword(formData.password))
      newErrors.push(
        'Mot de passe : 8+ caractères, 1 majuscule, 1 minuscule, 1 chiffre'
      );

    if (formData.password !== formData.confirmPassword)
      newErrors.push('Les mots de passe ne correspondent pas');

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);

      // Simulation API propre
      await new Promise((resolve) => setTimeout(resolve, 1000));

      alert('✅ Inscription réussie');
    } catch {
      setServerError('Erreur serveur, veuillez réessayer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: '2rem auto' }}>
      <h1>Inscription</h1>

      <form onSubmit={handleSubmit}>
        <input name="nom" placeholder="Nom" onChange={handleChange} required />
        <input name="prenom" placeholder="Prénom" onChange={handleChange} required />
        <input
          name="email"
          type="email"
          placeholder="Email"
          onChange={handleChange}
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Mot de passe"
          onChange={handleChange}
          required
        />
        <input
          name="confirmPassword"
          type="password"
          placeholder="Confirmation"
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Chargement...' : "S'inscrire"}
        </button>
      </form>

      {errors.length > 0 && (
        <div style={{ color: 'red' }}>
          {errors.map((e, i) => (
            <p key={i}>{e}</p>
          ))}
        </div>
      )}

      {serverError && <p style={{ color: 'red' }}>{serverError}</p>}

      <Link to="/">← Accueil</Link>
    </div>
  );
}

export default Signup;
