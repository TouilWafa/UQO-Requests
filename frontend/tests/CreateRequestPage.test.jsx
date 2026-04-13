import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import CreateRequestPage from "../src/pages/requests/CreateRequestPage";

const mockNavigate = vi.fn();

// Mock de useNavigate
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock du composant CreateRequest
vi.mock("../../components/CreateRequest", () => ({
  default: ({ onCreated }) => (
    <div>
      <p>Composant CreateRequest chargé</p>
      <button onClick={() => onCreated({ id: 123 })}>
        Simuler création
      </button>
    </div>
  ),
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <CreateRequestPage />
    </MemoryRouter>
  );
}

describe("CreateRequestPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("affiche les éléments principaux de la page", () => {
    renderPage();

    expect(screen.getByText(/nouvelle demande/i)).toBeInTheDocument();
    expect(screen.getByText(/créer une demande/i)).toBeInTheDocument();
    expect(
      screen.getByText(/soumettez une demande avec les informations essentielles/i)
    ).toBeInTheDocument();
  });

  

  test("affiche le lien retour au tableau de bord", () => {
    renderPage();

    const backLink = screen.getByRole("link", {
      name: /retour au tableau de bord/i,
    });

    expect(backLink).toBeInTheDocument();
    expect(backLink).toHaveAttribute("href", "/dashboard");
  });

  
});