import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { LoginForm } from "../login-form";
import { UserProvider } from "@/context/UserContext";

// Mock next/navigation
const mockPush = jest.fn();
const mockRefresh = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

// Mock Supabase client
const mockSignIn = jest.fn();
jest.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: mockSignIn,
    },
  }),
}));

// Mock refetchUser from UserContext
const mockRefetchUser = jest.fn();
jest.mock("@/context/UserContext", () => ({
  useUser: () => ({ refetchUser: mockRefetchUser }),
  UserProvider: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe("LoginForm", () => {
  it("renders email and password fields, login button, and links", () => {
    render(
      <UserProvider>
        <LoginForm />
      </UserProvider>
    );
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Login/i })).toBeInTheDocument();
    expect(screen.getByText(/Forgot your password/i)).toBeInTheDocument();
    expect(screen.getByText(/Sign up/i)).toBeInTheDocument();
  });

  it("updates input fields when typing", () => {
    render(
      <UserProvider>
        <LoginForm />
      </UserProvider>
    );
    const emailInput = screen.getByLabelText(/Email/i);
    const passwordInput = screen.getByLabelText(/Password/i);

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });

    expect(emailInput).toHaveValue("test@example.com");
    expect(passwordInput).toHaveValue("password123");
  });

  it("shows loading state and disables button when submitting", async () => {
    mockSignIn.mockResolvedValueOnce({ error: null });
    render(
      <UserProvider>
        <LoginForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "password123" },
    });

    await waitFor(() => {
      fireEvent.click(screen.getByRole("button", { name: /Login/i }));
    });

    // Button should show loading text and be disabled
    const loadingButton = await screen.findByRole("button", {
      name: /Logging in.../i,
    });

    waitFor(() => {
      expect(loadingButton).toBeInTheDocument();
      expect(loadingButton).toBeDisabled();
    });
  });

  it("calls signInWithPassword with correct credentials", async () => {
    mockSignIn.mockResolvedValueOnce({ error: null });
    render(
      <UserProvider>
        <LoginForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "password123" },
    });

    await waitFor(() => {
      fireEvent.click(screen.getByRole("button", { name: /Login/i }));
    });

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });
  });

  it("shows error message if signInWithPassword fails", async () => {
    mockSignIn.mockResolvedValueOnce({
      error: { message: "Invalid credentials" },
    });
    render(
      <UserProvider>
        <LoginForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "wrong@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "wrongpass" },
    });

    await waitFor(() => {
      fireEvent.click(screen.getByRole("button", { name: /Login/i }));
    });

    expect(await screen.findByText(/An error occurred/i)).toBeInTheDocument();
  });

  it("redirects and refreshes after successful login", async () => {
    mockSignIn.mockResolvedValueOnce({ error: null });
    render(
      <UserProvider>
        <LoginForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "password123" },
    });

    await waitFor(() => {
      fireEvent.click(screen.getByRole("button", { name: /Login/i }));
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });
});
