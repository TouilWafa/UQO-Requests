import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BrowserRouter } from 'react-router-dom'
import { render, screen, waitFor } from '@testing-library/react' 
import React from 'react'
import DashboardPage from '../src/pages/Dashboard/DashboardPage.jsx'
import GestionDashboardPage from '../src/pages/Dashboard/GestionDashboardPage.jsx'

// Mock des API 
vi.mock('../src/api/apiClient.js', () => ({
  apiGet: vi.fn().mockResolvedValue({ error: null, data: [] }),
  apiPost: vi.fn()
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

// Mock du module AuthContext 
vi.mock('../src/contexts/AuthContext.jsx', () => {
  const mockContext = React.createContext(null)
  return {
    AuthContext: mockContext,
    useAuth: () => ({
      currentUser: { id: 1, email: 'user@test.com', role: 'UTILISATEUR' },
      isAuthenticated: true,
      logout: vi.fn(),
      isLoading: false
    })
  }
})

// Récupérer le contexte mocké
import { AuthContext } from '../src/contexts/AuthContext.jsx'

const renderWithRole = (Component, role, status = 'ACTIF') => {
  const authValue = {
    currentUser: { id: 1, email: 'user@test.com', role, statut_compte: status },
    isAuthenticated: true,
    logout: vi.fn(),
    isLoading: false
  }
  
  return render(
    <AuthContext.Provider value={authValue}>
      <BrowserRouter>
        <Component />
      </BrowserRouter>
    </AuthContext.Provider>
  )
}

describe('Rendu conditionnel selon le rôle', () => {
  
  describe('Rôle UTILISATEUR - Dashboard standard', () => {
    beforeEach(() => {
      renderWithRole(DashboardPage, 'UTILISATEUR')
    })

    it('affiche le titre "Tableau de bord"', () => {
      expect(screen.getByText('Tableau de bord')).toBeInTheDocument()
      expect(screen.queryByText('Tableau de bord - Gestionnaire')).not.toBeInTheDocument()
    })

    it('affiche les KPIs pour utilisateur (Soumises, En cours, Approuvées, Clôturées)', () => {
      expect(screen.getByText('Soumises')).toBeInTheDocument()
      expect(screen.getByText('En cours')).toBeInTheDocument()
      expect(screen.getByText('Approuvées')).toBeInTheDocument()
      expect(screen.getByText('Clôturées')).toBeInTheDocument()
    })

    it('n\'affiche PAS le KPI "À traiter"', () => {
      expect(screen.queryByText('À traiter')).not.toBeInTheDocument()
    })

    it('affiche le bouton "+ Nouvelle demande"', () => {
      const newButton = screen.getByRole('link', { name: /\+ nouvelle demande/i })
      expect(newButton).toBeInTheDocument()
      expect(newButton).toHaveAttribute('href', '/demandes/nouvelle')
    })

    it('affiche le tableau avec colonnes utilisateur', () => {
      expect(screen.getByText('ID')).toBeInTheDocument()
      expect(screen.getByText('Titre')).toBeInTheDocument()
      expect(screen.getByText('Type')).toBeInTheDocument()
      expect(screen.getByText('Statut')).toBeInTheDocument()
      expect(screen.getByText('Créée le')).toBeInTheDocument()
      expect(screen.getByText('Modifiée le')).toBeInTheDocument()
      expect(screen.getByText('Action')).toBeInTheDocument()
      
      expect(screen.queryByText('Demandeur')).not.toBeInTheDocument()
    })

    it('affiche le bouton de déconnexion', () => {
      expect(screen.getByRole('button', { name: /se déconnecter/i })).toBeInTheDocument()
    })
  })

  describe('Rôle GESTIONNAIRE - Dashboard gestionnaire', () => {
    beforeEach(async () => {
      renderWithRole(GestionDashboardPage, 'GESTIONNAIRE')
      
      // Attendre que le chargement se termine
      await waitFor(() => {
        expect(screen.queryByText('Chargement...')).not.toBeInTheDocument()
      })
    })

    it('affiche le titre "Tableau de bord - Gestionnaire"', () => {
      expect(screen.getByText('Tableau de bord - Gestionnaire')).toBeInTheDocument()
    })

    it('affiche les KPIs spécifiques gestionnaire', () => {

      const kpiLabels = document.querySelectorAll('.u3-statLabel')
      const kpiTexts = Array.from(kpiLabels).map(el => el.textContent)
      
      // Vérifier que tous les textes sont présents
      expect(kpiTexts).toContain('À traiter')
      expect(kpiTexts).toContain('Soumises')
      expect(kpiTexts).toContain('En cours')
      expect(kpiTexts).toContain('Clôturées')
    })

    it('n\'affiche PAS le KPI "Approuvées" ', () => {
      expect(screen.queryByText('Approuvées')).not.toBeInTheDocument()
    })

    it('affiche les filtres par statut (Tous, Soumise, En cours, Approuvée, Rejetée)', () => {
      expect(screen.getByRole('button', { name: 'Tous' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Soumise' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'En cours' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Approuvée' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Rejetée' })).toBeInTheDocument()
    })

    it('affiche le tableau avec colonne "Demandeur"', () => {
      expect(screen.getByText('Demandeur')).toBeInTheDocument()
      expect(screen.getByText('ID')).toBeInTheDocument()
      expect(screen.getByText('Titre')).toBeInTheDocument()
      expect(screen.getByText('Type')).toBeInTheDocument()
      expect(screen.getByText('Statut')).toBeInTheDocument()
    })

    it('affiche le bouton de déconnexion', () => {
      expect(screen.getByRole('button', { name: /se déconnecter/i })).toBeInTheDocument()
    })
  })

  describe('Rôle ADMIN - Accès au dashboard gestionnaire', () => {
    it('permet à l\'admin d\'accéder au dashboard gestionnaire', () => {
      renderWithRole(GestionDashboardPage, 'ADMIN')
      
      expect(screen.getByText('Tableau de bord - Gestionnaire')).toBeInTheDocument()
      expect(screen.getByText('À traiter')).toBeInTheDocument()
    })
  })

  describe('Comparaison directe des deux dashboards', () => {
    it('le dashboard utilisateur n\'a pas les filtres de statut', () => {
      renderWithRole(DashboardPage, 'UTILISATEUR')
      
      expect(screen.queryByRole('button', { name: 'Tous' })).not.toBeInTheDocument()
    })

    it('le dashboard utilisateur a un message différent pour liste vide', async () => {
      renderWithRole(DashboardPage, 'UTILISATEUR')
      
      const emptyMessage = await screen.findByText(/vous n'avez aucune demande/i)
      expect(emptyMessage).toBeInTheDocument()
    })

    it('le dashboard gestionnaire a un message différent pour liste vide', async () => {
      renderWithRole(GestionDashboardPage, 'GESTIONNAIRE')
      
      const emptyMessage = await screen.findByText(/aucune demande ne correspond/i)
      expect(emptyMessage).toBeInTheDocument()
    })
  })
})