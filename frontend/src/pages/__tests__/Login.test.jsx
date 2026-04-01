import { describe, it, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Login from '../Login';
import { AuthProvider } from '../../contexts/AuthContext';

// Mock de l'API
vi.mock('../../api/apiClient.js');

// Wrapper pour Router et AuthProvider
const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Login Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render login page without crashing');
  it('should render form element');
  it('should have link for signup');
  it('should render submit button');
  it('should render text inputs');
  it('should allow input in text fields');
});
