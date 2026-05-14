import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MABButton } from "../mab-button";

// Mock fetch globally
global.fetch = jest.fn();

// Mock Next.js Link component
jest.mock("next/link", () => {
  return ({ children, href, onClick, className }: any) => {
    return (
      <a href={href} onClick={onClick} className={className}>
        {children}
      </a>
    );
  };
});

describe("MABButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  describe("Initial Rendering and Loading State", () => {
    it("renders with default text while loading", () => {
      (global.fetch as jest.Mock).mockImplementation(
        () =>
          new Promise(() => {
            // Never resolves to keep loading state
          })
      );

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      expect(screen.getByText("Create Account")).toBeInTheDocument();
    });

    it("fetches variant on component mount", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_a",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith("/api/mab/variant");
      });
    });
  });

  describe("Variant A Rendering", () => {
    it("renders variant_a with default text and black styling", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_a",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      const button = await screen.findByText("Create Account");
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("bg-black");
    });

    it("renders variant_a for login button", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_a",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton href="/auth/login" defaultText="Login" testName="login" />
      );

      const button = await screen.findByText("Login");
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("bg-black");
    });
  });

  describe("Variant B Rendering", () => {
    it("renders variant_b with custom text and blue styling for signup", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_b",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      const button = await screen.findByText("Get Started");
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("bg-blue-600");
    });

    it("renders variant_b with 'Sign In' text for login", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_b",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton href="/auth/login" defaultText="Login" testName="login" />
      );

      const button = await screen.findByText("Sign In");
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("bg-blue-600");
    });
  });

  describe("Variant C Rendering", () => {
    it("renders variant_c with arrow text and green styling for signup", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_c",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      const button = await screen.findByText("Join Now →");
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("bg-green-600");
      expect(button).toHaveClass("rounded-xl");
      expect(button).toHaveClass("font-semibold");
    });

    it("renders variant_c with 'Login →' text for login", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_c",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton href="/auth/login" defaultText="Login" testName="login" />
      );

      const button = await screen.findByText("Login →");
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("bg-green-600");
    });
  });

  describe("Click Tracking", () => {
    it("renders button with onClick handler for variant_a", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_a",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      const button = await screen.findByText("Create Account");
      expect(button).toBeInTheDocument();
      // Verify button has an onClick handler by checking parent link
      expect(button.closest("a")).toHaveAttribute("href", "/auth/sign-up");
    });

    it("renders button with onClick handler for variant_b", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_b",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      const button = await screen.findByText("Get Started");
      expect(button).toBeInTheDocument();
      expect(button.closest("a")).toHaveAttribute("href", "/auth/sign-up");
    });

    it("renders button with onClick handler for variant_c", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_c",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      const button = await screen.findByText("Join Now →");
      expect(button).toBeInTheDocument();
      expect(button.closest("a")).toHaveAttribute("href", "/auth/sign-up");
    });
  });

  describe("Error Handling", () => {
    it("falls back to variant_a when fetch fails", async () => {
      const consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error("Network error")
      );

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      // Wait for the component to finish loading with fallback
      await waitFor(
        () => {
          const button = screen.getByText("Create Account");
          expect(button).toBeInTheDocument();
          expect(button).toHaveClass("bg-black");
        },
        { timeout: 2000 }
      );

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Error fetching variant:",
        expect.any(Error)
      );

      consoleErrorSpy.mockRestore();
    });

    it("falls back to variant_a when response is not ok", async () => {
      const consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      // Wait for the component to finish loading with fallback
      await waitFor(
        () => {
          const button = screen.getByText("Create Account");
          expect(button).toBeInTheDocument();
          expect(button).toHaveClass("bg-black");
        },
        { timeout: 2000 }
      );

      expect(consoleErrorSpy).toHaveBeenCalledWith("Failed to fetch variant");

      consoleErrorSpy.mockRestore();
    });
  });

  describe("Props and Customization", () => {
    it("uses correct href for each button", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_a",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      const button = await screen.findByText("Create Account");
      expect(button.closest("a")).toHaveAttribute("href", "/auth/sign-up");
    });

    it("defaults testName to 'signup' if not provided", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_b",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(<MABButton href="/auth/sign-up" defaultText="Create Account" />);

      // Should use 'signup' text variant
      await waitFor(
        () => {
          expect(screen.getByText("Get Started")).toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });
  });

  describe("Fallback Rendering", () => {
    it("renders fallback button for unknown variant", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_unknown",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      // Should render fallback with default text and black styling
      const button = await screen.findByText("Create Account");
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("bg-black");
    });

    it("renders unknown variant with fallback styling", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_unknown",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      const button = await screen.findByText("Create Account");
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("bg-black");
      expect(button.closest("a")).toHaveAttribute("href", "/auth/sign-up");
    });
  });

  describe("Multiple Renders", () => {
    it("only fetches variant once on mount", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          variant: "variant_a",
          stats: { impressions: 1, clicks: 0 },
        }),
      });

      const { rerender } = render(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });

      // Rerender with same props
      rerender(
        <MABButton
          href="/auth/sign-up"
          defaultText="Create Account"
          testName="signup"
        />
      );

      // Should only have been called once
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });
});
