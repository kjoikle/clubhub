import React from "react";
import { render, screen, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { UserProvider, useUser } from "../UserContext";
import { User } from "@/types/user";

// Mock Supabase client
const mockGetUser = jest.fn();
const mockFrom = jest.fn(() => ({
  select: jest.fn(() => ({
    eq: jest.fn(() => ({
      single: jest.fn(() => ({
        data: {
          id: "123",
          email: "test@example.com",
          display_name: "Test User",
        },
      })),
    })),
  })),
}));

jest.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
    from: mockFrom,
  }),
}));

const TEST_USER: User = {
  id: "123",
  email: "test@example.com",
  displayName: "Test User",
};

function TestComponent() {
  const { user, refetchUser } = useUser();
  return (
    <div>
      <span data-testid="email">{user?.email ?? "no-user"}</span>
      <button onClick={refetchUser}>Refetch</button>
    </div>
  );
}

describe("UserContext", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("handles logout and sets user to null", async () => {
    // Simulate user present, then logout
    mockGetUser.mockResolvedValueOnce({
      data: {
        user: {
          id: TEST_USER.id,
          email: TEST_USER.email,
          user_metadata: { displayName: TEST_USER.displayName },
        },
      },
    });
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent(TEST_USER.email);
    });
    // Simulate logout (user is null)
    mockGetUser.mockResolvedValueOnce({ data: { user: null } });
    act(() => {
      screen.getByRole("button", { name: /refetch/i }).click();
    });
    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent("no-user");
    });
  });

  it("handles case where getUser returns no authUser object", async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: undefined } });
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent("no-user");
    });
  });

  it("handles error when supabase.getUser throws", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    mockGetUser.mockImplementationOnce(() => {
      throw new Error("Supabase error");
    });
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent("no-user");
    });
    spy.mockRestore();
  });

  it("handles alternate branch when user metadata is missing", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: "789", email: "altbranch@example.com" } },
    });
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent(
        "altbranch@example.com"
      );
    });
  });

  it("throws error if useUser is called outside provider", () => {
    // Suppress error output for this test
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TestComponent />)).toThrow(
      "useUser must be used within UserProvider"
    );
    spy.mockRestore();
  });

  it("renders with no user initially", async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: null } });
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent("no-user");
    });
  });

  it("fetches and provides user info", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: {
        user: {
          id: TEST_USER.id,
          email: TEST_USER.email,
          user_metadata: { displayName: TEST_USER.displayName },
        },
      },
    });
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent(TEST_USER.email);
    });
  });

  it("refetches user info when refetchUser is called", async () => {
    // First call: no user
    mockGetUser.mockResolvedValueOnce({ data: { user: null } });
    // Second call: user appears
    mockGetUser.mockResolvedValueOnce({
      data: {
        user: {
          id: TEST_USER.id,
          email: TEST_USER.email,
          user_metadata: { displayName: TEST_USER.displayName },
        },
      },
    });

    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent("no-user");
    });

    // Click refetch
    act(() => {
      screen.getByRole("button", { name: /refetch/i }).click();
    });

    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent(TEST_USER.email);
    });
  });

  it("handles user with missing displayName", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: {
        user: { id: "456", email: "nodisplay@example.com", user_metadata: {} },
      },
    });
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId("email")).toHaveTextContent(
        "nodisplay@example.com"
      );
    });
  });
});
