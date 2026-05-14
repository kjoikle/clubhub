import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AuthButton } from "../auth-button";

// Mock next/link
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

// Mock ProfileButton
jest.mock("../profile-button", () => ({
  __esModule: true,
  default: () => <div>ProfileButton</div>,
}));

// Mock Supabase client
const mockGetClaims = jest.fn();
jest.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getClaims: mockGetClaims,
    },
  }),
}));

describe("AuthButton", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("shows sign in and sign up buttons when not authenticated", async () => {
    mockGetClaims.mockResolvedValueOnce({ data: { claims: null } });
    const jsx = await AuthButton();
    render(jsx);
    expect(screen.getByText("Sign in")).toBeInTheDocument();
    expect(screen.getByText("Sign up")).toBeInTheDocument();
  });

  it("shows ProfileButton when authenticated", async () => {
    mockGetClaims.mockResolvedValueOnce({
      data: { claims: { sub: "user-id" } },
    });
    const jsx = await AuthButton();
    render(jsx);
    expect(screen.getByText("ProfileButton")).toBeInTheDocument();
  });
});
