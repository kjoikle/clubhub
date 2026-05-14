import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import AccountsDatabase from "../accounts-database";
import { Account } from "@/types/resources";

// Mock child components and hooks
jest.mock("../account-card", () => ({
  AccountCard: ({ account }: { account: Account }) => (
    <div data-testid="account-card">{account.platform}</div>
  ),
}));
jest.mock("../../common/edit-dialog", () => ({
  EditDialog: ({ open }: any) => open ? <div data-testid="edit-dialog" /> : null,
}));
jest.mock("../../common/search-filter-sort", () => ({
  SearchFilterSort: ({
    searchValue,
    onSearchChange,
    selectedFilters,
    onFilterChange,
    sortValue,
    onSortChange,
    sortDirection,
    onSortDirectionChange,
  }: any) => (
    <div data-testid="search-filter-sort">
      <input
        data-testid="search-input"
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search..."
      />
      <button
        data-testid="filter-button"
        onClick={() => onFilterChange(selectedFilters.length ? [] : ["Instagram"])}
      >
        Toggle Filter
      </button>
      <button
        data-testid="sort-button"
        onClick={() => onSortChange(sortValue === "platform" ? "username" : "platform")}
      >
        Toggle Sort
      </button>
      <button
        data-testid="sort-direction-button"
        onClick={() => onSortDirectionChange(sortDirection === "asc" ? "desc" : "asc")}
      >
        Toggle Direction
      </button>
    </div>
  ),
  processItems: jest.fn(({ items, searchQuery, selectedFilters }) => {
    let result = [...items];
    if (searchQuery) {
      result = result.filter((item: Account) =>
        item.platform.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedFilters && selectedFilters.length > 0) {
      result = result.filter((item: Account) =>
        selectedFilters.includes(item.platform)
      );
    }
    return result;
  }),
}));
jest.mock("next/navigation", () => ({ useParams: () => ({ club_id: "1" }) }));

let mockQueryState: {
  data: Account[];
  isLoading: boolean;
  error: { message: string } | null;
} = {
  data: [
    {
      id: "1",
      platform: "Instagram",
      username: "insta_user",
      club_id: "1",
    },
    {
      id: "2",
      platform: "Gmail",
      username: "gmail_user",
      club_id: "1",
    },
  ],
  isLoading: false,
  error: null,
};

// Mock React Query
const mutateFns: any[] = [];
jest.mock("@tanstack/react-query", () => ({
  useQuery: () => mockQueryState,
  useMutation: (options: any) => {
    const m = jest.fn(async (arg: any) => {
      let result;
      if (options && typeof options.mutationFn === "function") {
        result = options.mutationFn(arg);
        // await if it's a promise
        if (result && typeof result.then === "function") {
          result = await result;
        }
      }
      // call onSuccess if provided
      if (options && typeof options.onSuccess === "function") {
        try {
          options.onSuccess(result, arg);
        } catch (e) {
          // swallow errors from onSuccess in tests
        }
      }
      return result;
    });
    mutateFns.push(m);
    return { mutate: m, isPending: false };
  },
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));

describe("AccountsDatabase", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mutateFns.length = 0;
    mockQueryState = {
      data: [
        {
          id: "1",
          platform: "Instagram",
          username: "insta_user",
          club_id: "1",
        },
        {
          id: "2",
          platform: "Gmail",
          username: "gmail_user",
          club_id: "1",
        },
      ],
      isLoading: false,
      error: null,
    };
  });

  it("renders the database title and create button", () => {
    render(<AccountsDatabase />);
    expect(screen.getByText(/Accounts Database/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Create Account/i })
    ).toBeInTheDocument();
  });

  it("renders the search filter sort component", () => {
    render(<AccountsDatabase />);
    expect(screen.getByTestId("search-filter-sort")).toBeInTheDocument();
  });

  it("renders all account cards", () => {
    render(<AccountsDatabase />);
    const cards = screen.getAllByTestId("account-card");
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveTextContent("Instagram");
    expect(cards[1]).toHaveTextContent("Gmail");
  });

  it("filters accounts when search is used", () => {
    render(<AccountsDatabase />);
    const searchInput = screen.getByTestId("search-input");
    fireEvent.change(searchInput, { target: { value: "Instagram" } });
    // After search, processItems mock will filter to only Instagram
    const cards = screen.getAllByTestId("account-card");
    expect(cards).toHaveLength(1);
    expect(cards[0]).toHaveTextContent("Instagram");
  });

  it("filters accounts when filter is applied", () => {
    render(<AccountsDatabase />);
    const filterButton = screen.getByTestId("filter-button");
    fireEvent.click(filterButton);
    // After filter by Instagram, processItems mock will filter to only Instagram accounts
    const cards = screen.getAllByTestId("account-card");
    expect(cards).toHaveLength(1);
    expect(cards[0]).toHaveTextContent("Instagram");
  });

  it("shows edit dialog when create button is clicked", () => {
    render(<AccountsDatabase />);
    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));
    expect(screen.getByTestId("edit-dialog")).toBeInTheDocument();
  });

  it("shows 'No accounts found.' if accounts list is empty", () => {
    mockQueryState = { data: [], isLoading: false, error: null };
    render(<AccountsDatabase />);
    expect(screen.getByText(/No accounts found./i)).toBeInTheDocument();
  });

  it("shows 'No accounts match your search criteria.' when search returns no results", () => {
    render(<AccountsDatabase />);
    const searchInput = screen.getByTestId("search-input");
    fireEvent.change(searchInput, { target: { value: "NonexistentPlatform" } });
    expect(screen.getByText(/No accounts match your search criteria./i)).toBeInTheDocument();
  });

  it("shows loading section when isLoading is true", () => {
    mockQueryState = { data: [], isLoading: true, error: null };
    render(<AccountsDatabase />);
    expect(screen.getByText(/Loading accounts/i)).toBeInTheDocument();
  });

  it("shows error section when error is present", () => {
    mockQueryState = {
      data: [],
      isLoading: false,
      error: { message: "Failed to load accounts." },
    };
    render(<AccountsDatabase />);
    expect(screen.getByText(/Failed to load accounts./i)).toBeInTheDocument();
  });

  it("mutation functions call the appropriate API endpoints", async () => {
    // mock fetch to succeed
    (global as any).fetch = jest
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({}) });

    render(<AccountsDatabase />);

    // we expect three mutationFns: create, update, delete
    expect(mutateFns.length).toBeGreaterThanOrEqual(3);

    // call create mutation (passes newAccount)
    await mutateFns[0]({ id: "new", platform: "X", username: "u" });
    expect((global as any).fetch).toHaveBeenCalledWith(
      "/api/clubs/1/resources/accounts/",
      expect.objectContaining({ method: "POST" })
    );

    // call update mutation (passes updatedAccount)
    await mutateFns[1]({ id: "u1", platform: "G" });
    expect((global as any).fetch).toHaveBeenCalledWith(
      "/api/clubs/1/resources/accounts/u1",
      expect.objectContaining({ method: "PUT" })
    );

    // call delete mutation (passes account_id)
    await mutateFns[2]("u1");
    expect((global as any).fetch).toHaveBeenCalledWith(
      "/api/clubs/1/resources/accounts/u1",
      expect.objectContaining({ method: "DELETE" })
    );
  });
});
