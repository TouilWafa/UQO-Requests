# Frontend Tests

Structure des tests pour le frontend avec Vitest.

## Structure

Tests co-located : chaque dossier source (`components/`, `pages/`, `api/`, `utils/`) contient un sous-dossier `__tests__/` avec les tests correspondants.
Les tests sont répartis à deux endroits :
1. **Tests co-localisés** : dans `src/**/__tests__/` pour les tests unitaires proches du code
2. **Tests globaux** : dans `tests/` pour les tests d'intégration et de navigation

```
frontend/
├── src/
│   ├── components/
│   │   ├── CreateRequest.jsx
│   │   ├── __tests__/
│   │   │   └── CreateRequest.test.js
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── __tests__/
│   │   │   └── Login.test.js
│   ├── api/
│   │   ├── apiClient.js
│   │   ├── __tests__/
│   │   │   └── apiClient.test.js
│   └── utils/
│       ├── auth.js
│       ├── __tests__/
│       │   └── auth.test.js
└── tests/
    └── test_messages_erreurs.test.jsx # Tests des messages d'erreur
    └── test_navigateur.test.jsx # Tests de navigation
    └── test_rendu.test.jsx # Tests du rendu conditionnel
    └── CreateRequestPage.test.jsx  # Tests affichage composants 
    └── Inscription.test.jsx  # Tests affichage composants + validation formulaire 
    └── ProfilePage.test.jsx 
    └── setup.js  # Configuration et mocks globaux
     
```

## Commandes

- `npm test` - Lancer tous les tests (watch mode)
- `npm run test:ui` - Lancer avec interface graphique Vitest
- `npm run test:coverage` - Générer rapport de couverture
- `npm run test:watch` - Mode watch (rechargement automatique)

# Lancer un fichier spécifique
Ex: npm test -- tests/test_rendu.test.jsx

## Exemple de test simple

```javascript
import { describe, it, expect } from 'vitest';
import { isAuthenticated } from '../../utils/auth';

describe('auth utilities', () => {
  it('should return false when user is not authenticated', () => {
    expect(isAuthenticated()).toBe(false);
  });
});
```

## Exemple de test de composant React

```javascript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MyComponent from '../MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Expected text')).toBeInTheDocument();
  });
});
```

## Mlocker des modules

```javascript
import { vi } from 'vitest';

vi.mock('../../api/requests.js', () => ({
  createRequest: vi.fn(),
}));
```

## Documentation

- [Vitest](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [@testing-library/jest-dom](https://github.com/testing-library/jest-dom)
