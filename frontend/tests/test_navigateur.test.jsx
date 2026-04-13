import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import React from 'react'
import { AuthProvider, useAuth } from '../src/contexts/AuthContext.jsx'
import DashboardPage from '../src/pages/Dashboard/DashboardPage.jsx'
import GestionDashboardPage from '../src/pages/Dashboard/GestionDashboardPage.jsx'

// Mock des API
vi.mock('../src/api/apiClient.js', () => ({
  apiGet: vi.fn().mockResolvedValue({ error: null, data: [] }),
  apiPost: vi.fn().mockResolvedValue({})
}))

vi.mock('../src/components/common/ErrorAlert.jsx', () => ({
  ErrorAlert: () => null
}))

vi.mock('../src/components/common/Spinner.jsx', () => ({
  default: () => <div>Chargement...</div>
}))

vi.mock('../src/api/requests.js', () => ({
  adaptRequest: (data) => data
}))

const Navigation = () => {
  const { currentUser, isAuthenticated, logout } = useAuth()
  
  return (
    <nav>
      {!isAuthenticated ? (
        <>
          <a href="/login" data-testid="nav-login">Connexion</a>
          <a href="/register" data-testid="nav-register">Inscription</a>
        </>
      ) : (
        <>
          <a href="/dashboard" data-testid="nav-dashboard">Dashboard</a>
          {(currentUser?.role === 'GESTIONNAIRE' || currentUser?.role === 'ADMIN') && (
            <a href="/gestion" data-testid="nav-gestion">Gestion</a>
          )}
          <button onClick={logout} data-testid="nav-logout">Déconnexion</button>
          <span data-testid="user-email">{currentUser?.email}</span>
        </>
      )}
    </nav>
  )
}

// Composant App 
const App = ({ initialEntries = ['/'] }) => {
  return (
    <AuthProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <Navigation />
        <Routes>
          <Route path="/login" element={<div data-testid="login-page">Page de connexion</div>} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/gestion" element={<GestionDashboardPage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  )
}

// Pour les tests avec des utilisateurs spécifiques, on a besoin d'un provider personnalisé
const CustomAuthProvider = ({ children, user, isAuthenticated }) => {
  // Créer un contexte mock pour les tests
  const mockValue = {
    currentUser: user,
    isAuthenticated: isAuthenticated,
    logout: vi.fn(),
    login: vi.fn(),
    isLoading: false,
    accessToken: null,
    refreshToken: null
  }
  
  return (
    <AuthContext.Provider value={mockValue}>
      {children}
    </AuthContext.Provider>
  )
}
const TestAuthContext = React.createContext(null)

const TestAuthProvider = ({ children, user, isAuthenticated, logout }) => {
  const value = {
    currentUser: user,
    isAuthenticated: isAuthenticated,
    logout: logout || vi.fn(),
    login: vi.fn(),
    isLoading: false
  }
  
  return (
    <TestAuthContext.Provider value={value}>
      {children}
    </TestAuthContext.Provider>
  )
}

// Hook pour utiliser le contexte de test
const useTestAuth = () => {
  const context = React.useContext(TestAuthContext)
  if (!context) {
    throw new Error('useTestAuth must be used within TestAuthProvider')
  }
  return context
}

// Composant App pour les tests
const TestApp = ({ user, isAuthenticated, logout, initialEntries = ['/'] }) => {
  return (
    <TestAuthProvider user={user} isAuthenticated={isAuthenticated} logout={logout}>
      <MemoryRouter initialEntries={initialEntries}>
        <TestNavigation />
        <Routes>
          <Route path="/login" element={<div data-testid="login-page">Page de connexion</div>} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/gestion" element={<GestionDashboardPage />} />
        </Routes>
      </MemoryRouter>
    </TestAuthProvider>
  )
}

// Navigation pour les tests
const TestNavigation = () => {
  const { currentUser, isAuthenticated, logout } = useTestAuth()
  
  return (
    <nav>
      {!isAuthenticated ? (
        <>
          <a href="/login" data-testid="nav-login">Connexion</a>
          <a href="/register" data-testid="nav-register">Inscription</a>
        </>
      ) : (
        <>
          <a href="/dashboard" data-testid="nav-dashboard">Dashboard</a>
          {(currentUser?.role === 'GESTIONNAIRE' || currentUser?.role === 'ADMIN') && (
            <a href="/gestion" data-testid="nav-gestion">Gestion</a>
          )}
          <button onClick={logout} data-testid="nav-logout">Déconnexion</button>
          <span data-testid="user-email">{currentUser?.email}</span>
        </>
      )}
    </nav>
  )
}

describe('Navigation selon l\'état d\'authentification', () => {
  const mockLogout = vi.fn()
  
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Utilisateur non authentifié', () => {
    it('affiche les liens de connexion et inscription', () => {
      render(<TestApp isAuthenticated={false} user={null} logout={mockLogout} />)
      
      expect(screen.getByTestId('nav-login')).toBeInTheDocument()
      expect(screen.getByTestId('nav-register')).toBeInTheDocument()
      expect(screen.queryByTestId('nav-dashboard')).not.toBeInTheDocument()
      expect(screen.queryByTestId('nav-logout')).not.toBeInTheDocument()
    })
  })

  describe('Utilisateur authentifié (rôle UTILISATEUR)', () => {
    const user = { id: 1, email: 'user@test.com', role: 'UTILISATEUR' }
    
    it('affiche les liens Dashboard et Déconnexion', () => {
      render(<TestApp isAuthenticated={true} user={user} logout={mockLogout} />)
      
      expect(screen.getByTestId('nav-dashboard')).toBeInTheDocument()
      expect(screen.getByTestId('nav-logout')).toBeInTheDocument()
      expect(screen.queryByTestId('nav-gestion')).not.toBeInTheDocument()
    })

    it('affiche l\'email de l\'utilisateur', () => {
      render(<TestApp isAuthenticated={true} user={user} logout={mockLogout} />)
      expect(screen.getByTestId('user-email')).toHaveTextContent('user@test.com')
    })
  })

  describe('Utilisateur authentifié (rôle GESTIONNAIRE)', () => {
    const user = { id: 2, email: 'manager@test.com', role: 'GESTIONNAIRE' }
    
    it('affiche les liens Dashboard, Gestion et Déconnexion', () => {
      render(<TestApp isAuthenticated={true} user={user} logout={mockLogout} />)
      
      expect(screen.getByTestId('nav-dashboard')).toBeInTheDocument()
      expect(screen.getByTestId('nav-gestion')).toBeInTheDocument()
      expect(screen.getByTestId('nav-logout')).toBeInTheDocument()
    })
  })

  describe('Déconnexion', () => {
    it('appelle la fonction logout', async () => {
      const user = { id: 1, email: 'user@test.com', role: 'UTILISATEUR' }
      const logout = vi.fn()
      
      render(<TestApp isAuthenticated={true} user={user} logout={logout} />)
      
      const logoutButton = screen.getByTestId('nav-logout')
      await userEvent.click(logoutButton)
      
      expect(logout).toHaveBeenCalledTimes(1)
    })
  })
})