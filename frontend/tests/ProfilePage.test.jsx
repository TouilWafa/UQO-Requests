import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import ProfilePage from "../src/pages/profile/ProfilePage";

// Mock API
const mockApiGet = vi.fn();
const mockApiPatch = vi.fn();
const mockApiPost = vi.fn();

vi.mock("../src/api/apiClient.js", () => ({
  apiGet: (...args) => mockApiGet(...args),
  apiPatch: (...args) => mockApiPatch(...args),
  apiPost: (...args) => mockApiPost(...args),
}));

vi.mock("../src/contexts/AuthContext.jsx", () => ({
  useAuth: () => ({
    currentUser: { role: "UTILISATEUR" },
  }),
}));

vi.mock("../src/components/common/ErrorAlert.jsx", () => ({
  ErrorAlert: ({ message }) => (message ? <div>{message}</div> : null),
  SuccessAlert: ({ message }) => (message ? <div>{message}</div> : null),
}));
function renderPage() {
  return render(
    <MemoryRouter>
      <ProfilePage />
    </MemoryRouter>
  );
}

describe("ProfilePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("affiche les données du profil", async () => {
    mockApiGet.mockResolvedValue({
      data: {
        first_name: "John",
        last_name: "smith",
        email: "john@test.com",
        matricule: "MAT-001",
        role: "UTILISATEUR",
      },
    });

    renderPage();

    expect(await screen.findByText("john@test.com")).toBeInTheDocument();

    expect(screen.getByText("MAT-001")).toBeInTheDocument();

   
    expect(screen.getAllByText(/utilisateur/i).length).toBeGreaterThan(0);
  });

  test("permet de modifier le prénom et le nom", async () => {
    const user = userEvent.setup();

    mockApiGet.mockResolvedValue({
      data: {
        first_name: "John",
        last_name: "smith",
        email: "john@test.com",
        matricule: "MAT-001",
        role: "UTILISATEUR",
      },
    });

    renderPage();

    const prenom = await screen.findByPlaceholderText("Votre prénom");

    
    const nom = screen.getByPlaceholderText("Votre nom");

    await user.clear(prenom);
    await user.type(prenom, "John");

    await user.clear(nom);
    await user.type(nom, "smith");

    expect(prenom).toHaveValue("John");
    expect(nom).toHaveValue("smith");
  });

  test("soumet les modifications du profil", async () => {
    const user = userEvent.setup();

    mockApiGet.mockResolvedValue({
      data: {
        first_name: "John",
        last_name: "smith",
        email: "john@test.com",
        matricule: "MAT-001",
        role: "UTILISATEUR",
      },
    });

    mockApiPatch.mockResolvedValue({ data: {} });

    renderPage();

    const prenom = await screen.findByPlaceholderText("Votre prénom");

    await user.clear(prenom);
    await user.type(prenom, "John");

    await user.click(
      screen.getByRole("button", { name: /enregistrer les modifications/i })
    );

    await waitFor(() => {
      expect(mockApiPatch).toHaveBeenCalledWith("/api/users/profile/", {
        first_name: "John",
        last_name: "smith",
      });
    });

    expect(
      screen.getByText(/profil mis à jour/i)
    ).toBeInTheDocument();
  });

  test("affiche erreur si champs vides", async () => {
    const user = userEvent.setup();

    mockApiGet.mockResolvedValue({
      data: {
        first_name: "John",
        last_name: "smith",
      },
    });

    renderPage();

    const prenom = await screen.findByPlaceholderText("Votre prénom");

    await user.clear(prenom);

    await user.click(
      screen.getByRole("button", { name: /enregistrer les modifications/i })
    );

    expect(screen.getByText(/le prénom est requis/i)).toBeInTheDocument();
  });

  test("ouvre le formulaire de changement de mot de passe", async () => {
    mockApiGet.mockResolvedValue({
      data: {
        first_name: "john",
        last_name: "smith",
      },
    });

    renderPage();

    const toggle = await screen.findByText(/changer le mot de passe/i);

    await userEvent.click(toggle);

    expect(
      screen.getByLabelText(/mot de passe actuel/i)
    ).toBeInTheDocument();
  });

  test("envoie le changement de mot de passe", async () => {
    const user = userEvent.setup();

    mockApiGet.mockResolvedValue({
      data: { first_name: "John", last_name: "smitj" },
    });

    mockApiPost.mockResolvedValue({ data: {} });

    renderPage();

    await user.click(await screen.findByText(/changer le mot de passe/i));

    await user.type(
      screen.getByLabelText(/mot de passe actuel/i),
      "Ancien123!"
    );
    await user.type(
      screen.getByLabelText(/nouveau mot de passe/i),
      "Nouveau123!"
    );
    await user.type(
      screen.getByLabelText(/confirmer le mot de passe/i),
      "Nouveau123!"
    );

    await user.click(
      screen.getByRole("button", { name: /modifier le mot de passe/i })
    );

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith(
        "/api/auth/change-password/",
        {
          current_password: "Ancien123!",
          new_password: "Nouveau123!",
          confirm_password: "Nouveau123!",
        }
      );
    });

    expect(
      screen.getByText(/mot de passe modifié avec succès/i)
    ).toBeInTheDocument();
  });
});