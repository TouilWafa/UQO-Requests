import '@testing-library/jest-dom';

// Mock de localStorage pour les tests avec vraie implémentation
const store = {};

const localStorageMock = {
  getItem: (key) => store[key] || null,
  setItem: (key, value) => {
    store[key] = value.toString();
  },
  removeItem: (key) => {
    delete store[key];
  },
  clear: () => {
    Object.keys(store).forEach(key => {
      delete store[key];
    });
  },
};

global.localStorage = localStorageMock;

// Mock de l'API pour les tests
global.fetch = () => Promise.resolve({
  json: () => Promise.resolve({}),
});
