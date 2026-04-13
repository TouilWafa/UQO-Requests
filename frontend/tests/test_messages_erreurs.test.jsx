import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BrowserRouter } from 'react-router-dom'
import DashboardPage from '../src/pages/Dashboard/DashboardPage.jsx'

// Mock des modules API 
vi.mock('../src/api/apiClient.js', () => ({
  apiGet: vi.fn(),
  apiPost: vi.fn()
}))

// Mock du hook useAuth
vi.mock('../src/contexts/AuthContext.jsx', () => ({
  useAuth: () => ({
    currentUser: { id: 1, email: 'user@test.com', role: 'UTILISATEUR' },
    isAuthenticated: true,
    logout: vi.fn(),
    isLoading: false
  })
}))

import { apiGet } from '../src/api/apiClient.js'

const renderWithAuth = () => {
  const user = userEvent.setup()
  return {
    user,
    ...render(
      <BrowserRouter>
        <DashboardPage />
      </BrowserRouter>
    )
  }
}

describe('Tests du DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // Message d'erreur API
  it('affiche un message d\'erreur quand l\'API retourne une erreur', async () => {
    const errorMessage = 'Erreur de connexion au serveur'
    apiGet.mockResolvedValue({ error: errorMessage, data: null })
    
    renderWithAuth()
    
    const errorAlert = await screen.findByText(errorMessage)
    expect(errorAlert).toBeInTheDocument()
  })

  //  Chargement
  it('affiche un spinner pendant le chargement des données', async () => {
    let resolvePromise
    const promise = new Promise((resolve) => {
      resolvePromise = resolve
    })
    apiGet.mockReturnValue(promise)
    renderWithAuth()
    const spinner = await screen.findByText(/chargement/i)
    expect(spinner).toBeInTheDocument()
    
    resolvePromise({ error: null, data: [] })
    
    await waitFor(() => {
      expect(screen.queryByText(/chargement/i)).not.toBeInTheDocument()
    })
  })

  //Liste vide
  it('affiche un message quand la liste des demandes est vide', async () => {
    apiGet.mockResolvedValue({ error: null, data: [] })
    
    renderWithAuth()
    
    const emptyMessage = await screen.findByText(/vous n'avez aucune demande/i)
    expect(emptyMessage).toBeInTheDocument()
  })
})