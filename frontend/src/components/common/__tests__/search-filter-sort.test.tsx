/**
 * Tests for SearchFilterSort component
 */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import {
  SearchFilterSort,
  searchItems,
  filterItems,
  sortItems,
  processItems,
} from "../search-filter-sort";

// Mock lucide-react icons
jest.mock("lucide-react", () => ({
  Search: () => <span data-testid="search-icon" />,
  Filter: () => <span data-testid="filter-icon" />,
  ArrowUpDown: () => <span data-testid="sort-icon" />,
  ArrowUp: () => <span data-testid="arrow-up-icon" />,
  ArrowDown: () => <span data-testid="arrow-down-icon" />,
  X: () => <span data-testid="x-icon" />,
}));

describe("SearchFilterSort Component", () => {
  const defaultProps = {
    searchValue: "",
    onSearchChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders search input with placeholder", () => {
    render(
      <SearchFilterSort
        {...defaultProps}
        searchPlaceholder="Search events..."
      />
    );

    expect(screen.getByPlaceholderText("Search events...")).toBeInTheDocument();
  });

  it("calls onSearchChange when typing in search input", () => {
    const onSearchChange = jest.fn();
    render(
      <SearchFilterSort {...defaultProps} onSearchChange={onSearchChange} />
    );

    const input = screen.getByPlaceholderText("Search...");
    fireEvent.change(input, { target: { value: "test query" } });

    expect(onSearchChange).toHaveBeenCalledWith("test query");
  });

  it("shows clear button when search has value", () => {
    render(<SearchFilterSort {...defaultProps} searchValue="test" />);

    expect(screen.getByTestId("x-icon")).toBeInTheDocument();
  });

  it("clears search when clear button is clicked", () => {
    const onSearchChange = jest.fn();
    render(
      <SearchFilterSort
        {...defaultProps}
        searchValue="test"
        onSearchChange={onSearchChange}
      />
    );

    // Find the button containing the X icon
    const clearButton = screen.getByTestId("x-icon").closest("button");
    if (clearButton) {
      fireEvent.click(clearButton);
    }

    expect(onSearchChange).toHaveBeenCalledWith("");
  });

  it("renders filter dropdown when filter options provided", () => {
    render(
      <SearchFilterSort
        {...defaultProps}
        filterOptions={[
          { value: "meeting", label: "Meeting" },
          { value: "social", label: "Social" },
        ]}
        selectedFilters={[]}
        onFilterChange={jest.fn()}
      />
    );

    expect(screen.getByText("Filter")).toBeInTheDocument();
  });

  it("renders sort dropdown when sort options provided", () => {
    render(
      <SearchFilterSort
        {...defaultProps}
        sortOptions={[
          { value: "date", label: "Date" },
          { value: "name", label: "Name" },
        ]}
        sortValue="date"
        onSortChange={jest.fn()}
      />
    );

    expect(screen.getByText("Date")).toBeInTheDocument();
  });

  it("shows active filter count badge", () => {
    render(
      <SearchFilterSort
        {...defaultProps}
        filterOptions={[
          { value: "meeting", label: "Meeting" },
          { value: "social", label: "Social" },
        ]}
        selectedFilters={["meeting", "social"]}
        onFilterChange={jest.fn()}
      />
    );

    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("shows active filters section when filters are selected", () => {
    render(
      <SearchFilterSort
        {...defaultProps}
        filterOptions={[
          { value: "meeting", label: "Meeting" },
          { value: "social", label: "Social" },
        ]}
        selectedFilters={["meeting"]}
        onFilterChange={jest.fn()}
      />
    );

    expect(screen.getByText("Active filters:")).toBeInTheDocument();
    expect(screen.getByText("Meeting")).toBeInTheDocument();
  });
});

describe("Search utility functions", () => {
  const testItems = [
    { id: 1, name: "Team Meeting", description: "Weekly standup" },
    { id: 2, name: "Social Event", description: "Pizza party" },
    { id: 3, name: "Workshop", description: "React training" },
  ];

  describe("searchItems", () => {
    it("returns all items when search query is empty", () => {
      const result = searchItems(testItems, "", ["name", "description"]);
      expect(result).toHaveLength(3);
    });

    it("filters items by search query", () => {
      const result = searchItems(testItems, "meeting", ["name", "description"]);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Team Meeting");
    });

    it("searches across multiple fields", () => {
      const result = searchItems(testItems, "pizza", ["name", "description"]);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Social Event");
    });

    it("is case insensitive", () => {
      const result = searchItems(testItems, "WORKSHOP", ["name"]);
      expect(result).toHaveLength(1);
    });
  });

  describe("filterItems", () => {
    const itemsWithTags = [
      { id: 1, name: "Event 1", tags: ["meeting", "important"] },
      { id: 2, name: "Event 2", tags: ["social"] },
      { id: 3, name: "Event 3", tags: ["workshop", "meeting"] },
    ];

    it("returns all items when no filters selected", () => {
      const result = filterItems(itemsWithTags, [], "tags");
      expect(result).toHaveLength(3);
    });

    it("filters items by array field", () => {
      const result = filterItems(itemsWithTags, ["meeting"], "tags");
      expect(result).toHaveLength(2);
    });

    it("filters items by multiple values", () => {
      const result = filterItems(itemsWithTags, ["social", "workshop"], "tags");
      expect(result).toHaveLength(2);
    });
  });

  describe("sortItems", () => {
    const itemsToSort = [
      { id: 1, name: "Charlie", date: "2024-01-15" },
      { id: 2, name: "Alice", date: "2024-01-10" },
      { id: 3, name: "Bob", date: "2024-01-20" },
    ];

    it("sorts strings ascending", () => {
      const result = sortItems(itemsToSort, "name", "asc");
      expect(result[0].name).toBe("Alice");
      expect(result[2].name).toBe("Charlie");
    });

    it("sorts strings descending", () => {
      const result = sortItems(itemsToSort, "name", "desc");
      expect(result[0].name).toBe("Charlie");
      expect(result[2].name).toBe("Alice");
    });

    it("sorts dates ascending", () => {
      const result = sortItems(itemsToSort, "date", "asc");
      expect(result[0].date).toBe("2024-01-10");
      expect(result[2].date).toBe("2024-01-20");
    });

    it("sorts dates descending", () => {
      const result = sortItems(itemsToSort, "date", "desc");
      expect(result[0].date).toBe("2024-01-20");
      expect(result[2].date).toBe("2024-01-10");
    });
  });

  describe("processItems", () => {
    const complexItems = [
      { id: 1, name: "Meeting A", category: "work", date: "2024-01-15" },
      { id: 2, name: "Party B", category: "social", date: "2024-01-10" },
      { id: 3, name: "Meeting C", category: "work", date: "2024-01-20" },
    ];

    it("applies search, filter, and sort together", () => {
      const result = processItems({
        items: complexItems,
        searchQuery: "meeting",
        searchFields: ["name"],
        selectedFilters: ["work"],
        filterField: "category",
        sortField: "date",
        sortDirection: "desc",
      });

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe("Meeting C");
      expect(result[1].name).toBe("Meeting A");
    });

    it("handles empty options gracefully", () => {
      const result = processItems({
        items: complexItems,
      });

      expect(result).toHaveLength(3);
    });
  });
});
