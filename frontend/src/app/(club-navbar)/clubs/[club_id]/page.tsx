/**
 * Club Dashboard Page
 * Displays club information, statistics, and pending post-event surveys.
 * Uses React Query for data fetching and caching.
 * Handles loading, error, and empty states.
 */
"use client";

import { use, useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryFunctionContext,
} from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { Event } from "@/types/events";
import { EditEventDialog } from "@/app/(club-navbar)/clubs/[club_id]/post-event-survey";
import { ClubDashboard, ClubGeneralData, ClubYearData } from "@/types/club";
import { AlertTriangleIcon } from "lucide-react";
import LoadingSection from "@/components/common/loading-section";
import { getCurrentAcademicYear } from "@/lib/year-utils";

// ============================================================================
// Type Definitions
// ============================================================================

const AVAILABLE_YEARS = ["2025-2026", "2024-2025", "2023-2024"] as const;

// ============================================================================
// API Functions
// ============================================================================

/**
 * Fetches general club information from the API.
 * @param club_id - The club ID
 */
const fetchClubGeneralData = async (
  club_id: string
): Promise<ClubGeneralData> => {
  const response = await fetch(`/api/clubs/${club_id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch club data");
  }
  return response.json();
};

const currentYear = getCurrentAcademicYear();

/**
 * Fetches current year data for a club from the API.
 * @param club_id - The club ID
 */
const fetchClubCurrentYearData = async (
  club_id: string
): Promise<ClubYearData | null> => {
  const response = await fetch(`/api/clubs/${club_id}/year/${currentYear}`);
  const data = await response.json();
  if (!response.ok || "error" in data) {
    throw new Error(data.error || "Failed to fetch club year data");
  }
  // Return null if empty object (no data exists for this year)
  if (Object.keys(data).length === 0) {
    return null;
  }
  return data;
};

/**
 * Fetches all events for a club from the API.
 * @param club_id - The club ID
 */
const fetchClubEvents = async (club_id: string): Promise<Event[]> => {
  const response = await fetch(`/api/clubs/${club_id}/events`);
  if (!response.ok) {
    throw new Error("Failed to fetch events");
  }
  const data = await response.json();
  return data || [];
};

/**
 * Fetches dashboard statistics for a club and year from the API.
 * @param context - React Query context containing queryKey with club_id and year
 */
const fetchClubDashboard = async (
  context: QueryFunctionContext<readonly unknown[]>
): Promise<ClubDashboard> => {
  const queryKey = context.queryKey;
  const [_key, id, year] = queryKey as readonly [
    string,
    string | number,
    string | undefined
  ];
  const yearParam = (year as string) || AVAILABLE_YEARS[0];
  const res = await fetch(
    `/api/clubs/${id}/dashboard?year=${encodeURIComponent(yearParam)}`
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body && (body as any).error) ||
        `Failed to fetch dashboard: ${res.status}`
    );
  }
  return (await res.json()) as ClubDashboard;
};

/**
 * Updates an event via the API.
 * @param club_id - The club ID
 * @param eventId - The event ID
 * @param updatedEvent - The updated event data
 */
const updateEvent = async ({
  club_id,
  eventId,
  updatedEvent,
}: {
  club_id: string;
  eventId: string;
  updatedEvent: Partial<Event>;
}): Promise<Event> => {
  const url = `/api/clubs/${club_id}/events/${eventId}`;
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedEvent),
  });

  // Try to read JSON; tolerate empty bodies (e.g., 204 No Content)
  let payload: any = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await response.json();
  } else {
    const text = await response.text();
    payload = text ? { raw: text } : null;
  }

  if (!response.ok) {
    const msg =
      (payload && (payload.error || payload.message)) ||
      `HTTP ${response.status} ${response.statusText}`;
    throw new Error(msg);
  }

  // Prefer the server's updated event if present; else fall back to what we sent
  return payload?.event ?? updatedEvent;
};

// ============================================================================
// Component
// ============================================================================

export default function ClubPage({
  params,
}: {
  params: Promise<{ club_id: string }>;
}) {
  const { club_id } = use(params);
  const queryClient = useQueryClient();

  // State for UI interactions
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dashboardYear, setDashboardYear] = useState<string>(
    AVAILABLE_YEARS[0]
  );

  // ============================================================================
  // React Query Hooks
  // ============================================================================

  // Fetch club general data
  const {
    data: clubGeneralData,
    isLoading: isLoadingGeneral,
    error: errorGeneral,
  } = useQuery<ClubGeneralData, Error>({
    queryKey: ["clubGeneral", club_id],
    queryFn: () => fetchClubGeneralData(club_id),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Fetch current year data
  const {
    data: clubCurrentYearData,
    isLoading: isLoadingYearData,
    error: errorYearData,
  } = useQuery<ClubYearData | null, Error>({
    queryKey: ["clubYearData", club_id],
    queryFn: () => fetchClubCurrentYearData(club_id),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Fetch events
  const {
    data: events = [],
    isLoading: isLoadingEvents,
    error: errorEvents,
  } = useQuery<Event[], Error>({
    queryKey: ["clubEvents", club_id],
    queryFn: () => fetchClubEvents(club_id),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  // Fetch dashboard statistics
  const {
    data: dashboardData,
    isLoading: dashboardLoading,
    error: dashboardError,
  } = useQuery<ClubDashboard, Error>({
    queryKey: ["clubDashboard", club_id, dashboardYear],
    queryFn: fetchClubDashboard,
    enabled: !!club_id && !!dashboardYear,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Update event mutation
  const updateEventMutation = useMutation({
    mutationFn: ({
      eventId,
      updatedEvent,
    }: {
      eventId: string;
      updatedEvent: Partial<Event>;
    }) => updateEvent({ club_id, eventId, updatedEvent }),
    onSuccess: () => {
      // Invalidate and refetch events and dashboard data after update
      queryClient.invalidateQueries({ queryKey: ["clubEvents", club_id] });
      queryClient.invalidateQueries({ queryKey: ["clubDashboard", club_id] });
    },
  });

  // ============================================================================
  // Event Handlers
  // ============================================================================

  const openEditDialog = (event: Event) => {
    setSelectedEvent(event);
    setIsDialogOpen(true);
  };

  const handleUpdateEvent = async (
    eventId: string,
    updatedEvent: Partial<Event>
  ) => {
    try {
      await updateEventMutation.mutateAsync({ eventId, updatedEvent });
    } catch (err) {
      console.error("Error updating event:", err);
      alert("Failed to update event. Please try again.");
    }
  };

  // ============================================================================
  // Derived Data
  // ============================================================================

  // Events that are past and still have an incomplete post-event survey
  const overdueSurveys = events.filter((ev) => {
    const eventDate = new Date(ev.timestamp);
    const isPast = eventDate < new Date();
    return isPast && !ev.is_survey_completed;
  });

  // Consolidate loading and error states
  const isLoading = isLoadingGeneral || isLoadingYearData || isLoadingEvents;
  const error = errorGeneral || errorYearData || errorEvents;

  // ============================================================================
  // Render Loading & Error States
  // ============================================================================

  if (error) {
    return (
      <div className="font-sans min-h-screen p-8 pb-20 sm:p-20">
        <main className="max-w-4xl mx-auto">
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        </main>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <LoadingSection loadingItem="Club Dashboard" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="font-sans min-h-screen p-8 pb-20 sm:p-20">
        <main className="flex flex-col gap-8 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {clubGeneralData?.name} Dashboard
          </h1>

          {/* Year selector */}
          <div className="flex items-center gap-3">
            <label htmlFor="year-select" className="font-medium">
              Year:
            </label>
            <select
              id="year-select"
              value={dashboardYear}
              onChange={(e) => setDashboardYear(e.target.value)}
              className="border rounded px-2 py-1"
            >
              {AVAILABLE_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Post-event surveys alert */}
          <section className="w-full">
            {overdueSurveys.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {overdueSurveys.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-4 border border-yellow-400 bg-yellow-50 rounded-lg shadow-md"
                  >
                    <h3 className="text-lg font-semibold text-gray-900">
                      {ev.title}
                    </h3>
                    <p className="text-sm text-gray-700 mt-1">
                      <AlertTriangleIcon className="inline mr-1" /> Post-event
                      survey not completed
                    </p>
                    <button
                      onClick={() => openEditDialog(ev)}
                      className="mt-3 px-3 py-1 bg-black text-white rounded hover:bg-gray-800"
                    >
                      Complete Survey
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Top summary tiles */}
          <div className="flex flex-col md:flex-row gap-4 w-full items-stretch">
            <div className="flex-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Avg Attendance</CardTitle>
                  <CardDescription>
                    Average attendance per event
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center">
                  {dashboardLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : dashboardError ? (
                    <span className="text-red-600">Error</span>
                  ) : (
                    <div className="text-3xl font-bold">
                      {dashboardData
                        ? Math.round(dashboardData.avg_attendance)
                        : "—"}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="flex-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Avg Engagement</CardTitle>
                  <CardDescription>Average engagement score</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center">
                  {dashboardLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : dashboardError ? (
                    <span className="text-red-600">Error</span>
                  ) : (
                    <div className="text-3xl font-bold">
                      {dashboardData
                        ? dashboardData.avg_engagement.toFixed(1)
                        : "—"}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="flex-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Total Budget Used</CardTitle>
                  <CardDescription>Total budget spent in year</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center">
                  {dashboardLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : dashboardError ? (
                    <span className="text-red-600">Error</span>
                  ) : (
                    <div className="text-3xl font-bold">
                      $
                      {dashboardData
                        ? dashboardData.total_budget.toLocaleString()
                        : "—"}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Club Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Club Overview</CardTitle>
              <CardDescription>
                Basic information about {clubGeneralData?.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p>
                <span className="font-semibold">Description:</span>{" "}
                {clubGeneralData?.description || "No description available"}
              </p>
              <p>
                <span className="font-semibold">Created:</span>{" "}
                {new Date(
                  clubGeneralData?.created_at || ""
                ).toLocaleDateString()}
              </p>
              <p>
                <span className="font-semibold">Join Code:</span>{" "}
                <Tooltip>
                  <TooltipTrigger>
                    <Badge variant="outline">
                      {clubGeneralData?.join_code || "None"}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    {clubGeneralData?.join_code
                      ? "Use this to invite members"
                      : "No join code available"}
                  </TooltipContent>
                </Tooltip>
              </p>
              <Badge variant="secondary">
                Current Year: {clubGeneralData?.current_year}
              </Badge>
            </CardContent>
          </Card>

          {selectedEvent && (
            <EditEventDialog
              event={selectedEvent}
              open={isDialogOpen}
              onOpenChange={setIsDialogOpen}
              onUpdateEvent={handleUpdateEvent}
            />
          )}
        </main>
      </div>
    </TooltipProvider>
  );
}
