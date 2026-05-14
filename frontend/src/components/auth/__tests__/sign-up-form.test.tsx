it("shows error for weak password", async () => {
  mockSignUp.mockImplementationOnce(() => {
    const error = new Error("Password is too weak");
    return { error };
  });
  render(
    <UserProvider>
      <SignUpForm />
    </UserProvider>
  );
  fireEvent.change(screen.getByLabelText(/Email/i), {
    target: { value: "test@example.com" },
  });
  fireEvent.change(screen.getByLabelText(/Display Name/i), {
    target: { value: "Test User" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "123" },
  });
  fireEvent.change(screen.getByLabelText("Repeat Password"), {
    target: { value: "123" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
  expect(await screen.findByText(/Password is too weak/i)).toBeInTheDocument();
});

it("shows generic error if thrown value is not Error", async () => {
  mockSignUp.mockImplementationOnce(() => {
    throw "Something bad happened";
  });
  render(
    <UserProvider>
      <SignUpForm />
    </UserProvider>
  );
  fireEvent.change(screen.getByLabelText(/Email/i), {
    target: { value: "test@example.com" },
  });
  fireEvent.change(screen.getByLabelText(/Display Name/i), {
    target: { value: "Test User" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "password123" },
  });
  fireEvent.change(screen.getByLabelText("Repeat Password"), {
    target: { value: "password123" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
  expect(await screen.findByText(/An error occurred/i)).toBeInTheDocument();
});
it("shows error if password and repeatPassword do not match (1 vs 2)", async () => {
  render(
    <UserProvider>
      <SignUpForm />
    </UserProvider>
  );
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "test@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Display Name"), {
    target: { value: "Test User" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "1" },
  });
  fireEvent.change(screen.getByLabelText("Repeat Password"), {
    target: { value: "2" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
  expect(
    await screen.findByText(/Passwords do not match/i)
  ).toBeInTheDocument();
  expect(mockSignUp).not.toHaveBeenCalled();
});
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { SignUpForm } from "../sign-up-form";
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
const mockSignUp = jest.fn();
jest.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signUp: mockSignUp,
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

describe("SignUpForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders all input fields, button, and links", () => {
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Display Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Repeat Password")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Sign up/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Already have an account/i)).toBeInTheDocument();
    expect(screen.getByText(/Login/i)).toBeInTheDocument();
  });

  it("updates input fields when typing", () => {
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Repeat Password"), {
      target: { value: "password123" },
    });
    expect(screen.getByLabelText(/Email/i)).toHaveValue("test@example.com");
    expect(screen.getByLabelText(/Display Name/i)).toHaveValue("Test User");
    expect(screen.getByLabelText("Password")).toHaveValue("password123");
    expect(screen.getByLabelText("Repeat Password")).toHaveValue("password123");
  });

  it("shows error if passwords do not match", async () => {
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Repeat Password"), {
      target: { value: "password456" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
    expect(
      await screen.findByText(/Passwords do not match/i)
    ).toBeInTheDocument();
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it("shows loading state and disables button when submitting", async () => {
    mockSignUp.mockResolvedValueOnce({ error: null });
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Repeat Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
    const loadingButton = await screen.findByRole("button", {
      name: /Creating an account.../i,
    });
    waitFor(() => {
      expect(loadingButton).toBeInTheDocument();
      expect(loadingButton).toBeDisabled();
    });
  });

  it("calls signUp with correct credentials and display name", async () => {
    mockSignUp.mockResolvedValueOnce({ error: null });
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Repeat Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
        options: expect.objectContaining({
          emailRedirectTo: expect.stringContaining("/dashboard"),
          data: { display_name: "Test User" },
        }),
      });
    });
  });

  it("shows error message if signUp fails", async () => {
    // mockSignUp.mockResolvedValueOnce({
    //   error: { message: "Email already exists" },
    // });
    mockSignUp.mockImplementationOnce(() => {
      throw new Error("Email already exists");
    });
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Repeat Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
    expect(
      await screen.findByText(/Email already exists/i)
    ).toBeInTheDocument();
  });

  it("handles unknown error thrown in signUp", async () => {
    mockSignUp.mockImplementationOnce(() => {
      throw new Error("Network error");
    });
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Repeat Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
    expect(await screen.findByText(/Network error/i)).toBeInTheDocument();
  });

  it("redirects and refreshes after successful signup", async () => {
    mockSignUp.mockResolvedValueOnce({ error: null });
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Repeat Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign up/i }));
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
      expect(mockRefetchUser).toHaveBeenCalled();
      expect(mockRefresh).toHaveBeenCalled();
    });
  });
});
