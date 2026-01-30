import React, { useState } from 'react';
import '../pages/Dashboard.css';  // Import the Dashboard styles

interface CreateRequestProps {
  // Add props if needed
}

const CreateRequest: React.FC<CreateRequestProps> = () => {
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Logiciel');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    if (!titre.trim()) newErrors.titre = 'Le titre est requis';
    if (!description.trim()) newErrors.description = 'La description est requise';
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      alert(`Demande créée (simulation)!\nTitre: ${titre}\nType: ${type}`);
      setTitre('');
      setDescription('');
      setType('Logiciel');
      setErrors({});
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Titre Field */}
        <div>
          <div className="u3-statLabel" style={{ marginBottom: '8px' }}>
            Titre *
            {errors.titre && (
              <span style={{ color: '#dc3545', marginLeft: '8px', fontWeight: 'normal' }}>
                {errors.titre}
              </span>
            )}
          </div>
          <input
            type="text"
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            placeholder="Entrez le titre de votre demande"
            style={{
              width: '100%',
              padding: '12px 16px',
              border: `1px solid ${errors.titre ? '#dc3545' : 'var(--border)'}`,
              borderRadius: '8px',
              fontSize: '1rem',
              fontFamily: 'inherit',
              background: 'var(--card)',
              color: 'var(--text)'
            }}
          />
        </div>

        {/* Description Field */}
        <div>
          <div className="u3-statLabel" style={{ marginBottom: '8px' }}>
            Description *
            {errors.description && (
              <span style={{ color: '#dc3545', marginLeft: '8px', fontWeight: 'normal' }}>
                {errors.description}
              </span>
            )}
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez votre demande en détail"
            rows={4}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: `1px solid ${errors.description ? '#dc3545' : 'var(--border)'}`,
              borderRadius: '8px',
              fontSize: '1rem',
              fontFamily: 'inherit',
              background: 'var(--card)',
              color: 'var(--text)',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Type Field */}
        <div>
          <div className="u3-statLabel" style={{ marginBottom: '8px' }}>
            Type *
          </div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              fontSize: '1rem',
              fontFamily: 'inherit',
              background: 'var(--card)',
              color: 'var(--text)'
            }}
          >
            <option value="Logiciel">Logiciel</option>
            <option value="Approvisionnement">Approvisionnement</option>
            <option value="Remboursement">Remboursement</option>
            <option value="Bibliothèque">Bibliothèque</option>
          </select>
        </div>

        {/* Submit Buttons */}
        <div style={{ 
          display: 'flex', 
          gap: '16px', 
          marginTop: '24px',
          paddingTop: '20px',
          borderTop: '1px solid var(--border)'
        }}>
          <button
            type="submit"
            className="u3-link"
            style={{
              flex: 1,
              padding: '12px 24px',
              fontSize: '1rem',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            Créer la demande
          </button>
          
          <button
            type="button"
            onClick={() => {
              setTitre('');
              setDescription('');
              setType('Logiciel');
              setErrors({});
            }}
            style={{
              flex: 1,
              padding: '12px 24px',
              background: 'var(--muted)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontFamily: 'inherit',
              cursor: 'pointer'
            }}
          >
            Réinitialiser
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateRequest;