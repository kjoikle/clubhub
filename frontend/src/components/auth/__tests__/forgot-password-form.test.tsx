it("shows error message if resetPasswordForEmail returns error object", async () => {
  mockResetPasswordForEmail.mockResolvedValueOnce({
    error: { message: "Invalid email" },
  });
  render(<ForgotPasswordForm />);
  fireEvent.change(screen.getByLabelText(/Email/i), {
    target: { value: "bad@example.com" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Send reset email/i }));
  expect(await screen.findByText(/An error occurred/i)).toBeInTheDocument();
});

it("shows generic error if thrown value is not Error", async () => {
  mockResetPasswordForEmail.mockImplementationOnce(() => {
    throw "Something bad happened";
  });
  render(<ForgotPasswordForm />);
  fireEvent.change(screen.getByLabelText(/Email/i), {
    target: { value: "bad@example.com" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Send reset email/i }));
  expect(await screen.findByText(/An error occurred/i)).toBeInTheDocument();
});
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ForgotPasswordForm } from "../forgot-password-form";

// Mock Supabase client
const mockResetPasswordForEmail = jest.fn();
jest.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      resetPasswordForEmail: mockResetPasswordForEmail,
    },
  }),
}));

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders email input and button", () => {
    render(<ForgotPasswordForm />);
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Send reset email/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Already have an account/i)).toBeInTheDocument();
    expect(screen.getByText(/Login/i)).toBeInTheDocument();
  });

  it("updates email input when typing", () => {
    render(<ForgotPasswordForm />);
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    expect(screen.getByLabelText(/Email/i)).toHaveValue("test@example.com");
  });

  it("shows loading state and disables button when submitting", async () => {
    mockResetPasswordForEmail.mockResolvedValueOnce({ error: null });
    render(<ForgotPasswordForm />);
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send reset email/i }));
    const loadingButton = await screen.findByRole("button", {
      name: /Sending.../i,
    });
    waitFor(() => {
      expect(loadingButton).toBeInTheDocument();
      expect(loadingButton).toBeDisabled();
    });
  });

  it("calls resetPasswordForEmail with correct email", async () => {
    mockResetPasswordForEmail.mockResolvedValueOnce({ error: null });
    render(<ForgotPasswordForm />);
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send reset email/i }));
    await waitFor(() => {
      expect(mockResetPasswordForEmail).toHaveBeenCalledWith(
        "test@example.com",
        expect.any(Object)
      );
    });
  });

  it("shows error message if resetPasswordForEmail fails", async () => {
    mockResetPasswordForEmail.mockImplementationOnce(() => {
      throw new Error("Email not found");
    });
    render(<ForgotPasswordForm />);
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send reset email/i }));
    expect(await screen.findByText(/Email not found/i)).toBeInTheDocument();
  });

  it("shows success message after sending reset email", async () => {
    mockResetPasswordForEmail.mockResolvedValueOnce({ error: null });
    render(<ForgotPasswordForm />);
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send reset email/i }));
    await waitFor(() => {
      expect(screen.getByText(/Check Your Email/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Password reset instructions sent/i)
      ).toBeInTheDocument();
    });
  });
});
