import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import Home from "../page";

// Mock next/link to render a plain anchor so we can assert hrefs and classes
jest.mock("next/link", () => {
  const MockedLink = ({ children, href, className, style }: any) => (
    <a href={href} className={className} style={style}>
      {children}
    </a>
  );
  MockedLink.displayName = "Link";
  return MockedLink;
});

// Mock useUser to control user context
jest.mock("@/context/UserContext", () => ({
  useUser: () => ({ user: { displayName: "TestUser" } }),
}));

// Mock supabase client to prevent getUser errors in UserContext
jest.mock("@/lib/supabase/client", () => ({
  supabase: {
    auth: {
      getUser: jest
        .fn()
        .mockResolvedValue({ user: { displayName: "TestUser" } }),
    },
  },
}));

// Mock React Query
let mockQueryStates: Record<string, any> = {};
const mockInvalidateQueries = jest.fn();
const mockQueryClient = { invalidateQueries: mockInvalidateQueries };

jest.mock("@tanstack/react-query", () => {
  return {
    useQuery: (config: any) => {
      const queryKey = config?.queryKey;
      if (!queryKey || !Array.isArray(queryKey)) {
        return { data: null, isLoading: false, error: null };
      }

      const key = queryKey[0];
      const state = mockQueryStates[key] ?? {
        data: null,
        isLoading: false,
        error: null,
      };
      return state;
    },
    useQueryClient: () => mockQueryClient,
  };
});

describe("User Dashboard Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockQueryStates = {
      userClubs: {
        data: [],
        isLoading: false,
        error: null,
      },
    };
  });

  it("renders loading spinner on initial load", () => {
    mockQueryStates.userClubs = { data: [], isLoading: true, error: null };
    render(<Home />);
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it("renders error message if fetch fails", async () => {
    mockQueryStates.userClubs = {
      data: [],
      isLoading: false,
      error: { message: "Failed to fetch clubs" },
    };
    render(<Home />);
    const errorMsg = await screen.findByText(/Failed to fetch clubs/i);
    expect(errorMsg).toBeInTheDocument();
  });

  it("shows empty state when no clubs are returned", async () => {
    mockQueryStates.userClubs = { data: [], isLoading: false, error: null };
    render(<Home />);
    const emptyMsg = await screen.findByText(
      /You are not a member of any clubs yet/i
    );
    expect(emptyMsg).toBeInTheDocument();
    // No club links should exist
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("renders multiple clubs with correct info and classes", async () => {
    const clubs = [
      { id: 1, name: "Chess Club", description: "Play chess" },
      { id: 2, name: "Dance Club" },
      { id: 3, name: "Coding Club", description: "Code together" },
    ];
    mockQueryStates.userClubs = { data: clubs, isLoading: false, error: null };
    render(<Home />);
    // Wait for all club links
    const links = await screen.findAllByRole("link");
    expect(links).toHaveLength(clubs.length);
    // Check first link classes and description
    expect(links[0].className).toContain("bg-gray-300");
    expect(links[0].className).toContain("rounded-xl");
    expect(links[0]).toHaveAttribute("href", "/clubs/1/");
    expect(screen.getByText("Play chess")).toBeInTheDocument();
    expect(screen.getByText("Code together")).toBeInTheDocument();
    // Club without description should not render description
    expect(screen.queryByText("Dance Club")).toBeInTheDocument();
    expect(
      screen.queryByText("Dance Club description")
    ).not.toBeInTheDocument();
  });

  it("renders user display name in heading", async () => {
    mockQueryStates.userClubs = { data: [], isLoading: false, error: null };
    render(<Home />);
    await waitFor(() => {
      expect(screen.getByText(/TestUser's Clubs/i)).toBeInTheDocument();
    });
  });

  it("handles invalidateQueries when club changes", async () => {
    mockQueryStates.userClubs = {
      data: [{ id: 1, name: "Chess Club" }],
      isLoading: false,
      error: null,
    };
    render(<Home />);
    expect(mockQueryClient.invalidateQueries).not.toHaveBeenCalled();
    // The handleClubChange callback is passed to dialogs, so we can't test it directly
    // without mocking the dialogs and triggering their callbacks
  });

  it("shows loading state initially", () => {
    mockQueryStates.userClubs = { data: [], isLoading: true, error: null };
    render(<Home />);
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it("renders clubs grid with correct layout", async () => {
    const clubs = [
      { id: 1, name: "Chess Club", description: "Play chess" },
      { id: 2, name: "Dance Club", description: "Dance all night" },
    ];
    mockQueryStates.userClubs = { data: clubs, isLoading: false, error: null };
    render(<Home />);
    const links = await screen.findAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "/clubs/1/");
    expect(links[1]).toHaveAttribute("href", "/clubs/2/");
  });

  it("displays club descriptions when present", async () => {
    const clubs = [
      { id: 1, name: "Chess Club", description: "Strategic thinking" },
    ];
    mockQueryStates.userClubs = { data: clubs, isLoading: false, error: null };
    render(<Home />);
    expect(await screen.findByText("Strategic thinking")).toBeInTheDocument();
  });

  it("handles clubs without descriptions", async () => {
    const clubs = [{ id: 1, name: "Chess Club" }];
    mockQueryStates.userClubs = { data: clubs, isLoading: false, error: null };
    render(<Home />);
    expect(await screen.findByText("Chess Club")).toBeInTheDocument();
    // Should not throw errors when description is missing
  });

  it("displays error in Alert component", async () => {
    mockQueryStates.userClubs = {
      data: [],
      isLoading: false,
      error: { message: "Network error" },
    };
    render(<Home />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(await screen.findByText(/Network error/i)).toBeInTheDocument();
  });

  it("renders page header with actions", async () => {
    mockQueryStates.userClubs = { data: [], isLoading: false, error: null };
    render(<Home />);
    expect(await screen.findByText(/TestUser's Clubs/i)).toBeInTheDocument();
  });
});
