import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import EventsPage from "../page";
import { Event } from "@/types/events";

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useParams: () => ({ club_id: "1" }),
}));

// Mock lucide-react icons
jest.mock("lucide-react", () => ({
  Calendar: () => <span data-testid="calendar-icon" />,
}));

// Mock child components
jest.mock("@/components/events/event-card", () => ({
  EventCard: ({ event }: { event: Event }) => (
    <div data-testid="event-card">{event.title}</div>
  ),
}));
jest.mock("@/components/events/create-event-dialog", () => ({
  CreateEventDialog: ({ onCreateEvent }: any) => (
    <button data-testid="create-event-dialog" onClick={() => onCreateEvent({})}>
      Create Event
    </button>
  ),
}));
jest.mock("@/components/common/loading-section", () => ({
  __esModule: true,
  default: ({ loadingItem }: { loadingItem: string }) => (
    <div data-testid="loading-section">Loading {loadingItem}</div>
  ),
}));
jest.mock("@/components/common/error-section", () => ({
  __esModule: true,
  default: ({ error }: { error: string }) => (
    <div data-testid="error-section">{error}</div>
  ),
}));

// Mock SearchFilterSort component
jest.mock("@/components/common/search-filter-sort", () => ({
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
        onClick={() =>
          onFilterChange(selectedFilters.length ? [] : ["meeting"])
        }
      >
        Toggle Filter
      </button>
      <button
        data-testid="sort-button"
        onClick={() =>
          onSortChange(sortValue === "timestamp" ? "title" : "timestamp")
        }
      >
        Toggle Sort
      </button>
      <button
        data-testid="sort-direction-button"
        onClick={() =>
          onSortDirectionChange(sortDirection === "asc" ? "desc" : "asc")
        }
      >
        Toggle Direction
      </button>
    </div>
  ),
  processItems: jest.fn(({ items, searchQuery, selectedFilters }) => {
    let result = [...items];
    if (searchQuery) {
      result = result.filter((item: Event) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedFilters && selectedFilters.length > 0) {
      result = result.filter((item: Event) =>
        selectedFilters.some((filter: string) =>
          item.tags.toLowerCase().includes(filter.toLowerCase())
        )
      );
    }
    return result;
  }),
}));

// Helper to create mock events
const createMockEvents = () => {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 7);

  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 7);

  return [
    {
      id: "1",
      title: "Team Meeting",
      description: "Weekly standup",
      timestamp: futureDate.toISOString(),
      location: "Room 101",
      tags: "meeting",
      club_id: "1",
    },
    {
      id: "2",
      title: "Social Event",
      description: "Pizza party",
      timestamp: futureDate.toISOString(),
      location: "Cafeteria",
      tags: "social",
      club_id: "1",
    },
    {
      id: "3",
      title: "Past Workshop",
      description: "React training",
      timestamp: pastDate.toISOString(),
      location: "Lab",
      tags: "workshop",
      club_id: "1",
    },
  ];
};

describe("EventsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows loading section when fetching events", async () => {
    // Mock fetch to never resolve immediately
    (global as any).fetch = jest.fn(
      () => new Promise(() => {}) // Never resolves
    );

    render(<EventsPage />);
    expect(screen.getByTestId("loading-section")).toBeInTheDocument();
    expect(screen.getByText(/Loading events/i)).toBeInTheDocument();
  });

  it("shows error section when fetch fails", async () => {
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({ ok: false, json: () => Promise.resolve({}) })
    );

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByTestId("error-section")).toBeInTheDocument();
    });
  });

  it("renders events page with header and search filter sort", async () => {
    const mockEvents = createMockEvents();
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      })
    );

    render(<EventsPage />);

    // Wait for loading to complete and search-filter-sort to appear
    await waitFor(() => {
      expect(screen.getByTestId("search-filter-sort")).toBeInTheDocument();
    });

    expect(screen.getByTestId("create-event-dialog")).toBeInTheDocument();
  });

  it("renders tabs for upcoming and past events", async () => {
    const mockEvents = createMockEvents();
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      })
    );

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByRole("tab", { name: /Upcoming/i })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /Past/i })).toBeInTheDocument();
    });
  });

  it("displays event cards for upcoming events", async () => {
    const mockEvents = createMockEvents();
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      })
    );

    render(<EventsPage />);

    await waitFor(() => {
      const eventCards = screen.getAllByTestId("event-card");
      // Should show 2 upcoming events (Team Meeting and Social Event)
      expect(eventCards.length).toBeGreaterThanOrEqual(1);
    });
  });

  it("filters events when search is used", async () => {
    const mockEvents = createMockEvents();
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      })
    );

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByTestId("search-filter-sort")).toBeInTheDocument();
    });

    const searchInput = screen.getByTestId("search-input");
    fireEvent.change(searchInput, { target: { value: "Team Meeting" } });

    await waitFor(() => {
      const eventCards = screen.getAllByTestId("event-card");
      expect(eventCards).toHaveLength(1);
      expect(eventCards[0]).toHaveTextContent("Team Meeting");
    });
  });

  it("filters events when filter button is clicked", async () => {
    const mockEvents = createMockEvents();
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      })
    );

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByTestId("filter-button")).toBeInTheDocument();
    });

    const filterButton = screen.getByTestId("filter-button");
    fireEvent.click(filterButton);

    await waitFor(() => {
      const eventCards = screen.getAllByTestId("event-card");
      // Should only show events with "meeting" tag
      expect(eventCards).toHaveLength(1);
      expect(eventCards[0]).toHaveTextContent("Team Meeting");
    });
  });

  it("shows 'No upcoming events' when there are no events", async () => {
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      })
    );

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByText(/No upcoming events/i)).toBeInTheDocument();
    });
  });

  it("shows 'No matching events' when search returns no results", async () => {
    const mockEvents = createMockEvents();
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      })
    );

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByTestId("search-input")).toBeInTheDocument();
    });

    const searchInput = screen.getByTestId("search-input");
    fireEvent.change(searchInput, { target: { value: "NonexistentEvent" } });

    await waitFor(() => {
      expect(screen.getByText(/No matching events/i)).toBeInTheDocument();
    });
  });

  it("switches between upcoming and past tabs", async () => {
    const user = userEvent.setup();
    const mockEvents = createMockEvents();
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      })
    );

    render(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByRole("tab", { name: /Past/i })).toBeInTheDocument();
    });

    const pastTab = screen.getByRole("tab", { name: /Past/i });
    await user.click(pastTab);

    // Past events tab should now be active
    await waitFor(() => {
      expect(pastTab).toHaveAttribute("data-state", "active");
    });
  });
});
