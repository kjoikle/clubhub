import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Home from "../page";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Mock next/navigation
jest.mock("next/navigation", () => ({
  redirect: jest.fn(),
}));

// Mock Supabase client
jest.mock("@/lib/supabase/server", () => ({
  createClient: jest.fn(),
}));

// Mock next/link
jest.mock("next/link", () => {
  const MockedLink = ({
    children,
    href,
    className,
  }: {
    children: React.ReactNode;
    href: string;
    className?: string;
  }) => {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  };
  MockedLink.displayName = "Link";
  return MockedLink;
});

const mockedCreateClient = jest.mocked(createClient);
const mockedRedirect = jest.mocked(redirect);

describe("Landing Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the ClubHub header", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    render(page);

    expect(screen.getByText("ClubHub")).toBeInTheDocument();
  });

  it("renders the welcome heading", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    render(page);

    expect(
      screen.getByRole("heading", { name: /Welcome to ClubHub/i })
    ).toBeInTheDocument();
  });

  it("renders the subtitle", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    render(page);

    expect(screen.getByText("Club organization made easy")).toBeInTheDocument();
  });

  it("renders Create Account button with correct link", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    render(page);

    const createAccountButton = screen.getByRole("link", {
      name: /Create Account/i,
    });
    expect(createAccountButton).toBeInTheDocument();
    expect(createAccountButton).toHaveAttribute("href", "/auth/sign-up");
  });

  it("renders Login button with correct link", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    render(page);

    const loginButton = screen.getByRole("link", { name: /^Login$/i });
    expect(loginButton).toBeInTheDocument();
    expect(loginButton).toHaveAttribute("href", "/auth/login");
  });

  it("redirects to dashboard if user is authenticated", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest
          .fn()
          .mockResolvedValue({ data: { claims: { sub: "user-id" } } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    await Home();

    expect(mockedRedirect).toHaveBeenCalledWith("/dashboard");
  });

  it("does not redirect if user is not authenticated", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    render(page);

    expect(mockedRedirect).not.toHaveBeenCalled();
  });

  it("has proper styling classes for the main container", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    const { container } = render(page);

    const mainDiv = container.firstChild as HTMLElement;
    expect(mainDiv).toHaveClass("min-h-screen");
    expect(mainDiv).toHaveClass("bg-white");
    expect(mainDiv).toHaveClass("fixed");
    expect(mainDiv).toHaveClass("inset-0");
    expect(mainDiv).toHaveClass("z-50");
  });

  it("renders both CTA buttons", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    render(page);

    const links = screen.getAllByRole("link");
    // Should have 2 links: Create Account and Login (ClubHub header is just text)
    expect(links).toHaveLength(2);
  });

  it("applies correct styling to buttons", async () => {
    mockedCreateClient.mockResolvedValue({
      auth: {
        getClaims: jest.fn().mockResolvedValue({ data: { claims: null } }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);

    const page = await Home();
    render(page);

    const createAccountButton = screen.getByRole("link", {
      name: /Create Account/i,
    });
    const loginButton = screen.getByRole("link", { name: /^Login$/i });

    // Check that both buttons have the black background and white text styling
    expect(createAccountButton.className).toContain("bg-black");
    expect(createAccountButton.className).toContain("text-white");
    expect(loginButton.className).toContain("bg-black");
    expect(loginButton.className).toContain("text-white");
  });
});
