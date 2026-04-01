# Frontend Tests

Structure des tests pour le frontend avec Vitest.

## Structure

Tests co-located : chaque dossier source (`components/`, `pages/`, `api/`, `utils/`) contient un sous-dossier `__tests__/` avec les tests correspondants.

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
    └── setup.js  # Configuration et mocks globaux
```

## Commandes

- `npm test` - Lancer tous les tests (watch mode)
- `npm run test:ui` - Lancer avec interface graphique Vitest
- `npm run test:coverage` - Générer rapport de couverture
- `npm run test:watch` - Mode watch (rechargement automatique)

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
