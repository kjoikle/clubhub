import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import AlumniDirectory from "../alumni-directory";
import { Alum } from "@/types/resources";

// Mock child components and hooks
jest.mock("../alumni-card", () => ({
  AlumniCard: ({ alum }: { alum: Alum }) => (
    <div data-testid="alumni-card">{alum.name}</div>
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
        onClick={() => onFilterChange(selectedFilters.length ? [] : ["CS"])}
      >
        Toggle Filter
      </button>
      <button
        data-testid="sort-button"
        onClick={() => onSortChange(sortValue === "name" ? "graduation_year" : "name")}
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
      result = result.filter((item: Alum) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedFilters && selectedFilters.length > 0) {
      result = result.filter((item: Alum) =>
        selectedFilters.includes(item.major)
      );
    }
    return result;
  }),
}));
jest.mock("next/navigation", () => ({ useParams: () => ({ club_id: "1" }) }));

let mockQueryState: {
  data: Alum[];
  isLoading: boolean;
  error: { message: string } | null;
} = {
  data: [
    {
      id: "1",
      name: "Alice",
      graduation_year: 2022,
      club_position: "President",
      major: "CS",
      club_id: "1",
    },
    {
      id: "2",
      name: "Bob",
      graduation_year: 2021,
      club_position: "Member",
      major: "Math",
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
        if (result && typeof result.then === "function") {
          result = await result;
        }
      }
      if (options && typeof options.onSuccess === "function") {
        try {
          options.onSuccess(result, arg);
        } catch (e) {
          // ignore
        }
      }
      return result;
    });
    mutateFns.push(m);
    return { mutate: m, isPending: false };
  },
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));

describe("AlumniDirectory", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mutateFns.length = 0;
    mockQueryState = {
      data: [
        {
          id: "1",
          name: "Alice",
          graduation_year: 2022,
          club_position: "President",
          major: "CS",
          club_id: "1",
        },
        {
          id: "2",
          name: "Bob",
          graduation_year: 2021,
          club_position: "Member",
          major: "Math",
          club_id: "1",
        },
      ],
      isLoading: false,
      error: null,
    };
  });

  it("renders the directory title and create button", () => {
    render(<AlumniDirectory />);
    expect(screen.getByText(/Alumni Directory/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Create Alum/i })
    ).toBeInTheDocument();
  });

  it("renders the search filter sort component", () => {
    render(<AlumniDirectory />);
    expect(screen.getByTestId("search-filter-sort")).toBeInTheDocument();
  });

  it("renders all alumni cards", () => {
    render(<AlumniDirectory />);
    const cards = screen.getAllByTestId("alumni-card");
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveTextContent("Alice");
    expect(cards[1]).toHaveTextContent("Bob");
  });

  it("filters alumni when search is used", () => {
    render(<AlumniDirectory />);
    const searchInput = screen.getByTestId("search-input");
    fireEvent.change(searchInput, { target: { value: "Alice" } });
    // After search, processItems mock will filter to only Alice
    const cards = screen.getAllByTestId("alumni-card");
    expect(cards).toHaveLength(1);
    expect(cards[0]).toHaveTextContent("Alice");
  });

  it("filters alumni when filter is applied", () => {
    render(<AlumniDirectory />);
    const filterButton = screen.getByTestId("filter-button");
    fireEvent.click(filterButton);
    // After filter by CS, processItems mock will filter to only CS majors
    const cards = screen.getAllByTestId("alumni-card");
    expect(cards).toHaveLength(1);
    expect(cards[0]).toHaveTextContent("Alice");
  });

  it("shows edit dialog when create button is clicked", () => {
    render(<AlumniDirectory />);
    fireEvent.click(screen.getByRole("button", { name: /Create Alum/i }));
    expect(screen.getByTestId("edit-dialog")).toBeInTheDocument();
  });

  it("shows 'No alumni found.' if alumni list is empty", () => {
    mockQueryState = { data: [], isLoading: false, error: null };
    render(<AlumniDirectory />);
    expect(screen.getByText(/No alumni found./i)).toBeInTheDocument();
  });

  it("shows 'No alumni match your search criteria.' when search returns no results", () => {
    render(<AlumniDirectory />);
    const searchInput = screen.getByTestId("search-input");
    fireEvent.change(searchInput, { target: { value: "NonexistentPerson" } });
    expect(screen.getByText(/No alumni match your search criteria./i)).toBeInTheDocument();
  });

  it("shows loading section when isLoading is true", () => {
    mockQueryState = { data: [], isLoading: true, error: null };
    render(<AlumniDirectory />);
    expect(screen.getByText(/Loading alumni/i)).toBeInTheDocument();
  });

  it("shows error section when error is present", () => {
    mockQueryState = {
      data: [],
      isLoading: false,
      error: { message: "Failed to load alumni." },
    };
    render(<AlumniDirectory />);
    expect(screen.getByText(/Failed to load alumni./i)).toBeInTheDocument();
  });

  it("mutation functions call the appropriate API endpoints", async () => {
    // mock fetch to succeed
    (global as any).fetch = jest
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({}) });

    render(<AlumniDirectory />);

    // we expect three mutationFns: create, update, delete
    expect(mutateFns.length).toBeGreaterThanOrEqual(3);

    // call create mutation (passes newAlum)
    await mutateFns[0]({ id: "new", name: "N" });
    expect((global as any).fetch).toHaveBeenCalledWith(
      "/api/clubs/1/resources/alumni/",
      expect.objectContaining({ method: "POST" })
    );

    // call update mutation (passes updatedAlum)
    await mutateFns[1]({ id: "a1", name: "A" });
    expect((global as any).fetch).toHaveBeenCalledWith(
      "/api/clubs/1/resources/alumni/a1",
      expect.objectContaining({ method: "PUT" })
    );

    // call delete mutation (passes alum_id)
    await mutateFns[2]("a1");
    expect((global as any).fetch).toHaveBeenCalledWith(
      "/api/clubs/1/resources/alumni/a1",
      expect.objectContaining({ method: "DELETE" })
    );
  });
});
