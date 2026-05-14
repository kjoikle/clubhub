import React from "react";
import { render, screen, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import AnalyticsPage, { fetchClubAnalytics } from "../page";

// Mock the chart components since they come from external library
jest.mock("@/components/charts/line-chart", () => ({
  LineChart: () => <div data-testid="line-chart">Line Chart</div>,
}));

jest.mock("@/components/charts/bar-chart", () => ({
  BarChart: () => <div data-testid="bar-chart">Bar Chart</div>,
}));

jest.mock("@/components/charts/donut-chart", () => ({
  DonutChart: () => <div data-testid="donut-chart">Donut Chart</div>,
}));

// Mock loading and error sections
jest.mock("@/components/common/loading-section", () => {
  return function LoadingSection({ loadingItem }: any) {
    return <div data-testid="loading-section">Loading {loadingItem}...</div>;
  };
});

jest.mock("@/components/common/error-section", () => {
  return function ErrorSection({ section_name, error }: any) {
    return (
      <div data-testid="error-section">
        Error in {section_name}: {error}
      </div>
    );
  };
});

// Mock React Query
let mockQueryStates: Record<string, any> = {};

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
  };
});

const mockAnalyticsData = {
  metrics: {
    averageAttendance: 75,
    averageEngagementScore: 85,
    totalBudget: 1000,
    eventsThisMonth: 5,
    attendanceTrend: 10,
    engagementTrend: 5,
    budgetTrend: -5,
    eventsTrend: 2,
  },
  attendanceOverTime: [
    { month: "Jan", attendance: 100 },
    { month: "Feb", attendance: 50 },
  ],
  engagementOverTime: [
    { month: "Jan", engagement: 90, attendance: 100 },
    { month: "Feb", engagement: 80, attendance: 50 },
  ],
  eventFrequency: [
    { month: "Jan", events: 3 },
    { month: "Feb", events: 2 },
  ],
  attendanceByEventType: [
    { eventType: "Social", averageAttendance: 100, totalEvents: 3 },
    { eventType: "Meeting", averageAttendance: 50, totalEvents: 2 },
  ],
  engagementByEventType: [
    { eventType: "Social", engagementScore: 90, averageAttendance: 100 },
    { eventType: "Meeting", engagementScore: 75, averageAttendance: 50 },
  ],
  eventTypeDistribution: [
    { category: "Social", count: 3 },
    { category: "Meeting", count: 2 },
  ],
  costEfficiency: [
    { eventType: "Social", attendancePerDollar: 0.5, totalSpent: 600 },
  ],
  attendanceByLocation: [
    { location: "Student Center", attendance: 150, engagementScore: 85 },
  ],
  attendanceByTimeOfDay: [
    { timeSlot: "Evening (5-8pm)", attendance: 100, engagementScore: 90 },
  ],
  budgetAllocation: [
    { category: "Social", amount: 600 },
    { category: "Meeting", amount: 400 },
  ],
};

describe("AnalyticsPage Component Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockQueryStates = {
      "club-analytics": {
        data: null,
        isLoading: false,
        error: null,
      },
    };
  });

  it("renders loading state", async () => {
    mockQueryStates["club-analytics"] = {
      data: null,
      isLoading: true,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByTestId("loading-section")).toBeInTheDocument();
    });
  });

  it("renders error state", async () => {
    mockQueryStates["club-analytics"] = {
      data: null,
      isLoading: false,
      error: { message: "Failed to fetch analytics" },
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByTestId("error-section")).toBeInTheDocument();
    });
  });

  it("renders no data state when analytics is null", async () => {
    mockQueryStates["club-analytics"] = {
      data: null,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText(/No Analytics Available/i)).toBeInTheDocument();
    });
  });

  it("renders analytics data with all key metrics", async () => {
    mockQueryStates["club-analytics"] = {
      data: mockAnalyticsData,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText("Analytics")).toBeInTheDocument();
    });

    // Check key metrics are rendered
    expect(screen.getByText("75")).toBeInTheDocument();
    expect(screen.getByText("85")).toBeInTheDocument();
    expect(screen.getByText("$1,000")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders all required chart titles", async () => {
    mockQueryStates["club-analytics"] = {
      data: mockAnalyticsData,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText("Attendance Over Time")).toBeInTheDocument();
    });

    expect(screen.getByText("Engagement Score Trends")).toBeInTheDocument();
    expect(
      screen.getByText("Average Attendance by Event Type")
    ).toBeInTheDocument();
    expect(screen.getByText("Event Type Distribution")).toBeInTheDocument();
    expect(screen.getByText("Budget Allocation")).toBeInTheDocument();
  });

  it("renders trend indicators correctly", async () => {
    mockQueryStates["club-analytics"] = {
      data: mockAnalyticsData,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText("+10%")).toBeInTheDocument();
    });

    expect(screen.getByText("+5%")).toBeInTheDocument();
    expect(screen.getByText("-5%")).toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
  });

  it("handles empty event type distribution", async () => {
    const dataWithoutEventTypes = {
      ...mockAnalyticsData,
      eventTypeDistribution: [],
    };

    mockQueryStates["club-analytics"] = {
      data: dataWithoutEventTypes,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText(/No event data available/i)).toBeInTheDocument();
    });
  });

  it("handles zero budget allocation", async () => {
    const dataWithZeroBudget = {
      ...mockAnalyticsData,
      budgetAllocation: [{ category: "Events", amount: 0 }],
    };

    mockQueryStates["club-analytics"] = {
      data: dataWithZeroBudget,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText(/No budget data available/i)).toBeInTheDocument();
    });
  });

  it("renders metric card titles", async () => {
    mockQueryStates["club-analytics"] = {
      data: mockAnalyticsData,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText("Avg. Attendance")).toBeInTheDocument();
    });

    expect(screen.getByText("Engagement Score")).toBeInTheDocument();
    expect(screen.getByText("Total Budget Used")).toBeInTheDocument();
    expect(screen.getByText("Events This Month")).toBeInTheDocument();
  });

  it("renders page header and description", async () => {
    mockQueryStates["club-analytics"] = {
      data: mockAnalyticsData,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText("Analytics")).toBeInTheDocument();
    });

    expect(
      screen.getByText(
        /Gain insights into your club's performance and member engagement/i
      )
    ).toBeInTheDocument();
  });

  it("handles zero metrics gracefully", async () => {
    const dataWithZeros = {
      ...mockAnalyticsData,
      metrics: {
        averageAttendance: 0,
        averageEngagementScore: 0,
        totalBudget: 0,
        eventsThisMonth: 0,
        attendanceTrend: 0,
        engagementTrend: 0,
        budgetTrend: 0,
        eventsTrend: 0,
      },
    };

    mockQueryStates["club-analytics"] = {
      data: dataWithZeros,
      isLoading: false,
      error: null,
    };

    await act(async () => {
      render(<AnalyticsPage params={Promise.resolve({ club_id: "1" })} />);
    });

    await waitFor(() => {
      expect(screen.getByText("$0")).toBeInTheDocument();
    });
  });
});

describe("fetchClubAnalytics Function Tests", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it("fetches analytics data successfully", async () => {
    const mockResponse = {
      success: true,
      data: mockAnalyticsData,
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await fetchClubAnalytics("1", "current-year");

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/clubs/1/analytics?displayChoice=current-year"
    );
    expect(result).toEqual(mockAnalyticsData);
  });

  it("throws error when fetch fails", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    await expect(fetchClubAnalytics("1", "current-year")).rejects.toThrow(
      "Failed to fetch analytics"
    );
  });

  it("throws error when response is not successful", async () => {
    const mockResponse = {
      success: false,
      error: "Database error",
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    await expect(fetchClubAnalytics("1", "current-year")).rejects.toThrow(
      "Database error"
    );
  });

  it("uses default displayChoice parameter", async () => {
    const mockResponse = {
      success: true,
      data: mockAnalyticsData,
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    await fetchClubAnalytics("1");

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/clubs/1/analytics?displayChoice=current-year"
    );
  });

  it("handles cumulative displayChoice", async () => {
    const mockResponse = {
      success: true,
      data: mockAnalyticsData,
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    await fetchClubAnalytics("1", "cumulative");

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/clubs/1/analytics?displayChoice=cumulative"
    );
  });

  it("throws generic error when error message is missing", async () => {
    const mockResponse = {
      success: false,
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    await expect(fetchClubAnalytics("1", "current-year")).rejects.toThrow(
      "Failed to fetch analytics"
    );
  });
});
