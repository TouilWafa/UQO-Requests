import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import Inscription from "../src/pages/inscription/Inscription";

const mockNavigate = vi.fn();
const mockApiPost = vi.fn();

vi.mock("../src/api/apiClient.js", () => ({
  apiPost: (...args) => mockApiPost(...args),
}));

vi.mock("../src/components/common/ErrorAlert.jsx", () => ({
  ErrorAlert: ({ message }) => (message ? <div>{message}</div> : null),
  SuccessAlert: ({ message }) => (message ? <div>{message}</div> : null),
}));

describe("Inscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderPage() {
    return render(
      <MemoryRouter>
        <Inscription />
      </MemoryRouter>
    );
  }

  test("affiche les éléments principaux de la page", () => {
    renderPage();

    expect(screen.getByText(/créer un compte/i)).toBeInTheDocument();
    expect(
      screen.getByText(/rejoignez uqo-requests en quelques secondes/i)
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/prénom/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^nom/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/adresse courriel/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^mot de passe/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirmer le mot de passe/i)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /s'inscrire/i })
    ).toBeInTheDocument();
  });

  test("permet de saisir les champs du formulaire", async () => {
    const user = userEvent.setup();
    renderPage();

    const prenom = screen.getByLabelText(/prénom/i);
    const nom = screen.getByLabelText(/^nom/i);
    const email = screen.getByLabelText(/adresse courriel/i);

    await user.type(prenom, "Seynabou");
    await user.type(nom, "Dione");
    await user.type(email, "seynabou@uqo.ca");

    expect(prenom).toHaveValue("Seynabou");
    expect(nom).toHaveValue("Dione");
    expect(email).toHaveValue("seynabou@uqo.ca");
  });

  test("affiche une erreur si le prénom est vide après blur", async () => {
    const user = userEvent.setup();
    renderPage();

    const prenom = screen.getByLabelText(/prénom/i);
    await user.click(prenom);
    await user.tab();

    expect(screen.getByText(/le prénom est requis/i)).toBeInTheDocument();
  });

  test("affiche une erreur si le nom contient des caractères invalides", async () => {
    const user = userEvent.setup();
    renderPage();

    const nom = screen.getByLabelText(/^nom/i);
    await user.type(nom, "Dione123");
    await user.tab();

    expect(
      screen.getByText(/le nom ne peut contenir que des lettres/i)
    ).toBeInTheDocument();
  });

  test("affiche une erreur si l'adresse courriel est invalide", async () => {
    const user = userEvent.setup();
    renderPage();

    const email = screen.getByLabelText(/adresse courriel/i);
    await user.type(email, "email-invalide");
    await user.tab();

    expect(
      screen.getByText(/l'adresse courriel est invalide/i)
    ).toBeInTheDocument();
  });

  test("affiche une erreur si le mot de passe est trop court", async () => {
    const user = userEvent.setup();
    renderPage();

    const password = screen.getByLabelText(/^mot de passe/i);
    await user.type(password, "Ab1!");
    await user.tab();

    expect(
      screen.getByText(/le mot de passe doit contenir au moins 8 caractères/i)
    ).toBeInTheDocument();
  });

  test("affiche la checklist du mot de passe quand on commence à saisir", async () => {
    const user = userEvent.setup();
    renderPage();

    const password = screen.getByLabelText(/^mot de passe/i);
    await user.type(password, "Abc");

    expect(screen.getByText(/minimum 8 caractères/i)).toBeInTheDocument();
    expect(screen.getByText(/au moins une majuscule/i)).toBeInTheDocument();
    expect(screen.getByText(/au moins un chiffre/i)).toBeInTheDocument();
    expect(
      screen.getByText(/au moins un caractère spécial/i)
    ).toBeInTheDocument();
  });

  test("affiche une erreur si les mots de passe ne correspondent pas", async () => {
    const user = userEvent.setup();
    renderPage();

    const password = screen.getByLabelText(/^mot de passe/i);
    const confirm = screen.getByLabelText(/confirmer le mot de passe/i);

    await user.type(password, "Test123!");
    await user.type(confirm, "Autre123!");
    await user.tab();

    expect(
      screen.getByText(/les mots de passe ne correspondent pas/i)
    ).toBeInTheDocument();
  });

  test("soumet le formulaire avec des données valides", async () => {
    const user = userEvent.setup();

    mockApiPost.mockResolvedValue({ data: { ok: true } });

    renderPage();

    await user.type(screen.getByLabelText(/prénom/i), "Seynabou");
    await user.type(screen.getByLabelText(/^nom/i), "Dione");
    await user.type(screen.getByLabelText(/adresse courriel/i), "seynabou@uqo.ca");
    await user.type(screen.getByLabelText(/^mot de passe/i), "Test123!");
    await user.type(screen.getByLabelText(/confirmer le mot de passe/i), "Test123!");

    await user.click(screen.getByRole("button", { name: /s'inscrire/i }));

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith("/api/auth/register/", {
        first_name: "Seynabou",
        last_name: "Dione",
        email: "seynabou@uqo.ca",
        password: "Test123!",
        password_confirm: "Test123!",
      });
    });

    expect(
      screen.getByText(/inscription réussie ! redirection/i)
    ).toBeInTheDocument();
  });

  test("normalise les espaces dans prénom et nom avant soumission", async () => {
    const user = userEvent.setup();

    mockApiPost.mockResolvedValue({ data: { ok: true } });

    renderPage();

    await user.type(screen.getByLabelText(/prénom/i), "  Seynabou   ");
    await user.type(screen.getByLabelText(/^nom/i), "  Dione  ");
    await user.type(screen.getByLabelText(/adresse courriel/i), "TEST@UQO.CA");
    await user.type(screen.getByLabelText(/^mot de passe/i), "Test123!");
    await user.type(screen.getByLabelText(/confirmer le mot de passe/i), "Test123!");

    await user.click(screen.getByRole("button", { name: /s'inscrire/i }));

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith("/api/auth/register/", {
        first_name: "Seynabou",
        last_name: "Dione",
        email: "test@uqo.ca",
        password: "Test123!",
        password_confirm: "Test123!",
      });
    });
  });

  test("affiche l'erreur renvoyée par l'API", async () => {
    const user = userEvent.setup();

    mockApiPost.mockResolvedValue({
      error: "Un compte avec cette adresse courriel existe déjà.",
    });

    renderPage();

    await user.type(screen.getByLabelText(/prénom/i), "Seynabou");
    await user.type(screen.getByLabelText(/^nom/i), "Dione");
    await user.type(screen.getByLabelText(/adresse courriel/i), "seynabou@uqo.ca");
    await user.type(screen.getByLabelText(/^mot de passe/i), "Test123!");
    await user.type(screen.getByLabelText(/confirmer le mot de passe/i), "Test123!");

    await user.click(screen.getByRole("button", { name: /s'inscrire/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/un compte avec cette adresse courriel existe déjà/i)
      ).toBeInTheDocument();
    });
  });

  test("n'appelle pas l'API si le formulaire est invalide", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: /s'inscrire/i }));

    expect(mockApiPost).not.toHaveBeenCalled();

    expect(screen.getByText(/le prénom est requis/i)).toBeInTheDocument();
    expect(screen.getByText(/le nom est requis/i)).toBeInTheDocument();
    expect(screen.getByText(/l'adresse courriel est requise/i)).toBeInTheDocument();
    expect(screen.getByText(/le mot de passe est requis/i)).toBeInTheDocument();
    expect(
      screen.getByText(/veuillez confirmer votre mot de passe/i)
    ).toBeInTheDocument();
  });
});