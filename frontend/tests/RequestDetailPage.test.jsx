import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";

import RequestDetailPage from "../src/pages/requests/RequestDetailPage.jsx";

const mockApiGet = vi.fn();
const mockApiPost = vi.fn();

vi.mock("../src/api/apiClient.js", () => ({
  apiGet: (...args) => mockApiGet(...args),
  apiPost: (...args) => mockApiPost(...args),
}));

vi.mock("../src/api/requests.js", () => ({
  adaptRequest: (data) => data,
}));

vi.mock("../src/contexts/AuthContext.jsx", () => ({
  useAuth: () => ({
    currentUser: {
      email: "owner@example.com",
      role: "UTILISATEUR",
    },
  }),
}));

vi.mock("../src/components/common/ErrorAlert.jsx", () => ({
  ErrorAlert: ({ message }) => (message ? <div>{message}</div> : null),
  SuccessAlert: ({ message }) => (message ? <div>{message}</div> : null),
}));

vi.mock("../src/components/common/Spinner.jsx", () => ({
  default: () => <div>Chargement...</div>,
}));

function buildRequest() {
  return {
    id: 42,
    titre: "Besoin d'aide",
    description: "Description complete de la demande.",
    type: "Logiciel",
    statut: "Soumise",
    dateCreation: "2026-04-18T10:00:00Z",
    dateMaj: "2026-04-18T10:00:00Z",
    requester: "Owner",
    requesterEmail: "owner@example.com",
  };
}

function setApiResponses({ comments = [], history = [] } = {}) {
  mockApiGet.mockImplementation((endpoint) => {
    if (endpoint === "/api/requests/42/") {
      return Promise.resolve({ data: buildRequest() });
    }
    if (endpoint === "/api/requests/42/history/") {
      return Promise.resolve({ data: history });
    }
    if (endpoint === "/api/requests/42/comments/") {
      return Promise.resolve({ data: comments });
    }
    return Promise.resolve({ data: [] });
  });
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/demandes/42"]}>
      <Routes>
        <Route path="/demandes/:id" element={<RequestDetailPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("RequestDetailPage comments", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  test("affiche les commentaires recus pour la demande", async () => {
    setApiResponses({
      comments: [
        {
          id: 1,
          auteur: "owner@example.com",
          auteur_nom: "Owner",
          auteur_role: "Utilisateur",
          date: "2026-04-18T11:00:00Z",
          texte: "Premier commentaire",
        },
      ],
    });

    renderPage();

    expect(await screen.findByText("Premier commentaire")).toBeInTheDocument();
    expect(screen.getByText("Owner")).toBeInTheDocument();
    expect(screen.queryByText(/aucun commentaire pour le moment/i)).not.toBeInTheDocument();
  });

  test("affiche un message vide quand aucun commentaire n'existe", async () => {
    setApiResponses({ comments: [] });

    renderPage();

    expect(await screen.findByText(/aucun commentaire pour le moment/i)).toBeInTheDocument();
  });

  test("ajoute un commentaire et l'affiche dans la liste", async () => {
    const user = userEvent.setup();
    setApiResponses({ comments: [], history: [] });
    mockApiPost.mockResolvedValue({
      data: {
        id: 2,
        auteur: "owner@example.com",
        auteur_nom: "Owner",
        auteur_role: "Utilisateur",
        date: "2026-04-18T12:00:00Z",
        texte: "Nouveau commentaire",
      },
    });

    renderPage();

    await screen.findByText(/aucun commentaire pour le moment/i);
    await user.type(screen.getByRole("textbox"), "Nouveau commentaire");
    await user.click(screen.getByRole("button", { name: /envoyer/i }));

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith(
        "/api/requests/42/comments/",
        { texte: "Nouveau commentaire" }
      );
    });
    expect(await screen.findByText("Nouveau commentaire")).toBeInTheDocument();
  });

  test("desactive l'envoi tant que le commentaire est vide", async () => {
    const user = userEvent.setup();
    setApiResponses({ comments: [] });

    renderPage();

    await screen.findByText(/aucun commentaire pour le moment/i);
    const button = screen.getByRole("button", { name: /envoyer/i });
    const textarea = screen.getByRole("textbox");

    expect(button).toBeDisabled();

    await user.type(textarea, "   ");

    expect(button).toBeDisabled();
    expect(mockApiPost).not.toHaveBeenCalled();
  });
});
