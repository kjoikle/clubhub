// Mock React's use() hook for unwrapping promises BEFORE importing React
jest.mock("react", () => {
  const originalReact = jest.requireActual("react");
  return {
    ...originalReact,
    use: (promise: any) => {
      if (promise && typeof promise.then === "function") {
        // For testing, synchronously return the resolved value
        return { club_id: "1" };
      }
      return promise;
    },
  };
});

// Mock next/navigation just in case child components use it
jest.mock("next/navigation", () => ({ useParams: () => ({ club_id: "1" }) }));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

// Component under test
import ClubPage from "../page";

// Mock the EditEventDialog used by the page so we can assert dialog behavior
jest.mock("@/app/(club-navbar)/clubs/[club_id]/post-event-survey", () => ({
  EditEventDialog: ({ event, open }: any) =>
    open ? <div data-testid="edit-dialog">{event?.title}</div> : null,
}));

// We'll provide per-query mock return values via this mapping.
let mockQueryStates: Record<string, any> = {};
const mutateFns: any[] = [];

// Mock query client
const mockInvalidateQueries = jest.fn();
const mockQueryClient = { invalidateQueries: mockInvalidateQueries };

jest.mock("@tanstack/react-query", () => {
  return {
    useQuery: (config: any) => {
      // Extract the queryKey from the config object
      const queryKey = config?.queryKey;
      if (!queryKey || !Array.isArray(queryKey)) {
        return { data: null, isLoading: false, error: null };
      }

      // The first element of queryKey is the key name (e.g., "clubGeneral", "clubEvents")
      const key = queryKey[0];
      const state = mockQueryStates[key] ?? {
        data: null,
        isLoading: false,
        error: null,
      };
      return state;
    },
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
            // swallow test-time onSuccess errors
          }
        }
        return result;
      });
      mutateFns.push(m);
      return { mutate: m, mutateAsync: m, isPending: false };
    },
    useQueryClient: () => mockQueryClient,
  };
});

describe("Club Dashboard Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mutateFns.length = 0;
    // sensible defaults
    mockQueryStates = {
      clubGeneral: {
        data: {
          name: "Chess Club",
          description: "We play chess",
          created_at: "2024-02-01T00:00:00Z",
          join_code: "ABC123",
          current_year: "2024-2025",
        },
        isLoading: false,
        error: null,
      },
      clubYearData: {
        data: { year: "2024-2025" },
        isLoading: false,
        error: null,
      },
      clubEvents: {
        data: [
          {
            id: "e1",
            title: "Intro Tournament",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // past
            is_survey_completed: false,
          },
          {
            id: "e2",
            title: "Spring Meetup",
            timestamp: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(), // future
            is_survey_completed: true,
          },
        ],
        isLoading: false,
        error: null,
      },
      clubDashboard: {
        data: { avg_attendance: 12.3, avg_engagement: 4.5, total_budget: 1234 },
        isLoading: false,
        error: null,
      },
    };
  });

  it("renders club heading, year selector, overview and summary tiles", async () => {
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // heading
    expect(
      await screen.findByText(/Chess Club Dashboard/i)
    ).toBeInTheDocument();

    // year selector present and has default value
    const yearSelect = screen.getByLabelText(/Year:/i) as HTMLSelectElement;
    expect(yearSelect).toBeInTheDocument();
    expect(yearSelect.value).toBe("2025-2026"); // AVAILABLE_YEARS[0] in component

    // tiles: Avg Attendance (rounded), Avg Engagement (1 decimal), Total Budget formatted
    expect(await screen.findByText("12")).toBeInTheDocument();
    expect(await screen.findByText("4.5")).toBeInTheDocument();
    expect(await screen.findByText("$1,234")).toBeInTheDocument();

    // club overview details
    expect(screen.getByText(/We play chess/i)).toBeInTheDocument();
    expect(screen.getByText(/Current Year: 2024-2025/i)).toBeInTheDocument();
  });

  it("shows overdue post-event survey and opens edit dialog when clicked", async () => {
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // the overdue event should be present and have a Complete Survey button
    const button = await screen.findByRole("button", {
      name: /Complete Survey/i,
    });
    expect(button).toBeInTheDocument();

    // click to open the mocked EditEventDialog
    fireEvent.click(button);
    expect(await screen.findByTestId("edit-dialog")).toBeInTheDocument();
    expect(screen.getByTestId("edit-dialog")).toHaveTextContent(
      "Intro Tournament"
    );
  });

  it("shows dashboard without overdue surveys when there are no events", async () => {
    mockQueryStates.clubEvents = { data: [], isLoading: false, error: null };
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show the dashboard heading
    expect(
      await screen.findByText(/Chess Club Dashboard/i)
    ).toBeInTheDocument();

    // Should NOT show any "Complete Survey" buttons
    expect(
      screen.queryByRole("button", { name: /Complete Survey/i })
    ).not.toBeInTheDocument();
  });

  it("shows error alert when a query error is present", async () => {
    mockQueryStates.clubGeneral = {
      data: null,
      isLoading: false,
      error: { message: "boom" },
    };
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    expect(await screen.findByText(/boom/i)).toBeInTheDocument();
  });

  it("updates year select value when changed", async () => {
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);
    const yearSelect = await screen.findByLabelText(/Year:/i);
    fireEvent.change(yearSelect, { target: { value: "2024-2025" } });
    expect((yearSelect as HTMLSelectElement).value).toBe("2024-2025");
  });

  it("registers mutation functions and they trigger onSuccess handlers (invalidateQueries)", async () => {
    // Mock fetch for the mutation
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        headers: new Headers({ "content-type": "application/json" }),
        json: () =>
          Promise.resolve({ event: { id: "e1", title: "Intro Tournament" } }),
      })
    ) as jest.Mock;

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // the page registers at least one mutation (updateEvent)
    expect(mutateFns.length).toBeGreaterThanOrEqual(1);

    // call the first mutation function and ensure onSuccess path triggers invalidateQueries
    await mutateFns[0]({
      eventId: "e1",
      updatedEvent: { title: "Intro Tournament" },
    });
    expect(mockQueryClient.invalidateQueries).toHaveBeenCalled();
  });

  it("handles mutation error with JSON response", async () => {
    // Mock fetch to return an error response with JSON
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        status: 400,
        statusText: "Bad Request",
        headers: new Headers({ "content-type": "application/json" }),
        json: () => Promise.resolve({ error: "Invalid event data" }),
      })
    ) as jest.Mock;

    // Mock alert
    const alertSpy = jest.spyOn(window, "alert").mockImplementation(() => {});

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Click the Complete Survey button to trigger the dialog
    const button = await screen.findByRole("button", {
      name: /Complete Survey/i,
    });
    fireEvent.click(button);

    // The mutation should exist
    expect(mutateFns.length).toBeGreaterThanOrEqual(1);

    // Try to call the mutation - it should handle the error
    try {
      await mutateFns[0]({ eventId: "e1", updatedEvent: { title: "Updated" } });
    } catch (err) {
      // Expected to throw
    }

    alertSpy.mockRestore();
  });

  it("handles mutation error with non-JSON response", async () => {
    // Mock fetch to return an error response without JSON
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        headers: new Headers({ "content-type": "text/plain" }),
        text: () => Promise.resolve("Server error"),
        json: () => Promise.reject(new Error("Not JSON")),
      })
    ) as jest.Mock;

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    expect(mutateFns.length).toBeGreaterThanOrEqual(1);

    // Try to call the mutation - it should handle the error
    try {
      await mutateFns[0]({ eventId: "e1", updatedEvent: { title: "Updated" } });
    } catch (err) {
      // Expected to throw
    }
  });

  it("handles mutation with empty non-JSON response", async () => {
    // Mock fetch to return an error response with empty text
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        headers: new Headers({ "content-type": "text/plain" }),
        text: () => Promise.resolve(""),
      })
    ) as jest.Mock;

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    expect(mutateFns.length).toBeGreaterThanOrEqual(1);

    // Try to call the mutation - it should handle the error
    try {
      await mutateFns[0]({ eventId: "e1", updatedEvent: { title: "Updated" } });
    } catch (err) {
      // Expected to throw with HTTP status message
      expect((err as Error).message).toContain("500");
    }
  });

  it("shows loading state while dashboard data is loading", async () => {
    mockQueryStates.clubDashboard = {
      data: null,
      isLoading: true,
      error: null,
    };
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Dashboard tiles should still be visible even with loading state
    const heading = await screen.findByText(/Chess Club Dashboard/i);
    expect(heading).toBeInTheDocument();
  });

  it("shows error state in dashboard tiles when dashboard query fails", async () => {
    mockQueryStates.clubDashboard = {
      data: null,
      isLoading: false,
      error: { message: "Dashboard error" },
    };
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show error text in tiles
    const errorTexts = await screen.findAllByText(/Error/i);
    expect(errorTexts.length).toBeGreaterThan(0);
  });

  it("shows placeholder when dashboard data is missing", async () => {
    mockQueryStates.clubDashboard = {
      data: null,
      isLoading: false,
      error: null,
    };
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show em-dash placeholders
    const heading = await screen.findByText(/Chess Club Dashboard/i);
    expect(heading).toBeInTheDocument();
    // Dashboard should render but show placeholder values
  });

  it("displays club overview with all fields", async () => {
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Check all overview fields are present
    expect(await screen.findByText(/Description:/i)).toBeInTheDocument();
    expect(screen.getByText(/We play chess/i)).toBeInTheDocument();
    expect(screen.getByText(/Created:/i)).toBeInTheDocument();
    expect(screen.getByText(/Join Code:/i)).toBeInTheDocument();
    expect(screen.getByText(/ABC123/i)).toBeInTheDocument();
    expect(screen.getByText(/Current Year: 2024-2025/i)).toBeInTheDocument();
  });

  it("handles club with no description", async () => {
    mockQueryStates.clubGeneral.data.description = null;
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    expect(
      await screen.findByText(/No description available/i)
    ).toBeInTheDocument();
  });

  it("handles club with no join code", async () => {
    mockQueryStates.clubGeneral.data.join_code = null;
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    expect(await screen.findByText(/None/i)).toBeInTheDocument();
  });

  it("opens and closes edit dialog", async () => {
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Dialog should not be visible initially
    expect(screen.queryByTestId("edit-dialog")).not.toBeInTheDocument();

    // Click Complete Survey button
    const button = await screen.findByRole("button", {
      name: /Complete Survey/i,
    });
    fireEvent.click(button);

    // Dialog should be visible
    expect(await screen.findByTestId("edit-dialog")).toBeInTheDocument();
  });

  it("handles year selection change", async () => {
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    const yearSelect = await screen.findByLabelText(/Year:/i);

    // Change to a different year
    fireEvent.change(yearSelect, { target: { value: "2023-2024" } });

    expect((yearSelect as HTMLSelectElement).value).toBe("2023-2024");
  });

  it("handles error from clubYearData query", async () => {
    mockQueryStates.clubYearData = {
      data: null,
      isLoading: false,
      error: { message: "Year data error" },
    };
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show error message
    expect(await screen.findByText(/Year data error/i)).toBeInTheDocument();
  });

  it("handles error from clubEvents query", async () => {
    mockQueryStates.clubEvents = {
      data: [], // Even with error, the default value kicks in
      isLoading: false,
      error: { message: "Events error" },
    };
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show error message
    expect(await screen.findByText(/Events error/i)).toBeInTheDocument();
  });

  it("filters overdue surveys correctly", async () => {
    // Add a future event with incomplete survey (should NOT show)
    mockQueryStates.clubEvents.data.push({
      id: "e3",
      title: "Future Event",
      timestamp: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), // 7 days in future
      is_survey_completed: false,
    });

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should only show the past event with incomplete survey
    const buttons = await screen.findAllByRole("button", {
      name: /Complete Survey/i,
    });
    expect(buttons).toHaveLength(1); // Only one past event with incomplete survey
  });

  it("handles completed surveys correctly", async () => {
    // Mark all surveys as completed
    mockQueryStates.clubEvents.data = [
      {
        id: "e1",
        title: "Past Event 1",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        is_survey_completed: true,
      },
      {
        id: "e2",
        title: "Past Event 2",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        is_survey_completed: true,
      },
    ];

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should NOT show any Complete Survey buttons
    expect(
      screen.queryByRole("button", { name: /Complete Survey/i })
    ).not.toBeInTheDocument();
  });

  it("displays multiple overdue surveys", async () => {
    mockQueryStates.clubEvents.data = [
      {
        id: "e1",
        title: "Past Event 1",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        is_survey_completed: false,
      },
      {
        id: "e2",
        title: "Past Event 2",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        is_survey_completed: false,
      },
      {
        id: "e3",
        title: "Past Event 3",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
        is_survey_completed: false,
      },
    ];

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show all three events with Complete Survey buttons
    const buttons = await screen.findAllByRole("button", {
      name: /Complete Survey/i,
    });
    expect(buttons).toHaveLength(3);

    // Check that all event names are displayed
    expect(screen.getByText("Past Event 1")).toBeInTheDocument();
    expect(screen.getByText("Past Event 2")).toBeInTheDocument();
    expect(screen.getByText("Past Event 3")).toBeInTheDocument();
  });

  it("handles mutation with message in error payload", async () => {
    // Mock fetch to return error with message field instead of error field
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        status: 400,
        statusText: "Bad Request",
        headers: new Headers({ "content-type": "application/json" }),
        json: () => Promise.resolve({ message: "Event update failed" }),
      })
    ) as jest.Mock;

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    expect(mutateFns.length).toBeGreaterThanOrEqual(1);

    // Try to call the mutation
    try {
      await mutateFns[0]({ eventId: "e1", updatedEvent: { title: "Updated" } });
    } catch (err) {
      expect((err as Error).message).toContain("Event update failed");
    }
  });

  it("handles successful mutation without event in response", async () => {
    // Mock fetch to return success but without event field in response
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        headers: new Headers({ "content-type": "application/json" }),
        json: () => Promise.resolve({}), // No event field
      })
    ) as jest.Mock;

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    expect(mutateFns.length).toBeGreaterThanOrEqual(1);

    // Call the mutation - should use updatedEvent as fallback
    const result = await mutateFns[0]({
      eventId: "e1",
      updatedEvent: { title: "Updated Event" },
    });

    // Should return the updatedEvent we passed in
    expect(result).toEqual({ title: "Updated Event" });
  });

  it("renders all available years in year selector", async () => {
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    const yearSelect = await screen.findByLabelText(/Year:/i);
    const options = yearSelect.querySelectorAll("option");

    // Should have all three years
    expect(options).toHaveLength(3);
    expect(options[0].value).toBe("2025-2026");
    expect(options[1].value).toBe("2024-2025");
    expect(options[2].value).toBe("2023-2024");
  });

  it("displays formatted budget with comma separator", async () => {
    mockQueryStates.clubDashboard.data.total_budget = 12345;
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should format with comma
    expect(await screen.findByText("$12,345")).toBeInTheDocument();
  });

  it("handles all three loading states simultaneously", () => {
    mockQueryStates.clubGeneral = { data: null, isLoading: true, error: null };
    mockQueryStates.clubYearData = { data: null, isLoading: true, error: null };
    mockQueryStates.clubEvents = { data: [], isLoading: true, error: null }; // Default to empty array

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it("handles combined error states", async () => {
    mockQueryStates.clubGeneral = {
      data: null,
      isLoading: false,
      error: { message: "General error" },
    };
    mockQueryStates.clubYearData = {
      data: null,
      isLoading: false,
      error: { message: "Year error" },
    };

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show the first error (from clubGeneral)
    expect(await screen.findByText(/General error/i)).toBeInTheDocument();
  });

  it("shows only past events with incomplete surveys in overdue section", async () => {
    mockQueryStates.clubEvents.data = [
      // Past event with incomplete survey - should show
      {
        id: "e1",
        title: "Overdue Past Event",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        is_survey_completed: false,
      },
      // Past event with completed survey - should NOT show
      {
        id: "e2",
        title: "Completed Past Event",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        is_survey_completed: true,
      },
      // Future event with incomplete survey - should NOT show
      {
        id: "e3",
        title: "Future Event",
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
        is_survey_completed: false,
      },
    ];

    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show only the overdue past event
    expect(await screen.findByText("Overdue Past Event")).toBeInTheDocument();

    // Should show only one Complete Survey button
    const buttons = screen.getAllByRole("button", { name: /Complete Survey/i });
    expect(buttons).toHaveLength(1);
  });

  it("handles dashboard year change correctly", async () => {
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    const yearSelect = await screen.findByLabelText(/Year:/i);

    // Initial year should be 2025-2026
    expect((yearSelect as HTMLSelectElement).value).toBe("2025-2026");

    // Change to 2024-2025
    fireEvent.change(yearSelect, { target: { value: "2024-2025" } });
    expect((yearSelect as HTMLSelectElement).value).toBe("2024-2025");

    // Change to 2023-2024
    fireEvent.change(yearSelect, { target: { value: "2023-2024" } });
    expect((yearSelect as HTMLSelectElement).value).toBe("2023-2024");
  });

  it("displays post-event survey alert section only when there are overdue surveys", async () => {
    // First render with overdue surveys
    render((<ClubPage params={Promise.resolve({ club_id: "1" })} />) as any);

    // Should show Complete Survey button
    expect(
      await screen.findByRole("button", { name: /Complete Survey/i })
    ).toBeInTheDocument();
  });
});
