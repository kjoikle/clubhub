"use client";

import { LineChart } from "@/components/charts/line-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import {
  ChartBar,
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
} from "lucide-react";
import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClubAnalytics, AnalyticsApiResponse } from "@/types/analytics";
import LoadingSection from "@/components/common/loading-section";
import ErrorSection from "@/components/common/error-section";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Event type constants - export this later to a shared constants file
export const EVENT_TYPES = [
  "Meeting",
  "Social",
  "Workshop",
  "Fundraiser",
  "Other",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/**
 * Fetches analytics data for a given club from the API.
 * @param club_id - The club ID
 */
export const fetchClubAnalytics = async (
  club_id: string,
  displayChoice: "cumulative" | "current-year" = "current-year"
): Promise<ClubAnalytics> => {
  const res = await fetch(
    `/api/clubs/${club_id}/analytics?displayChoice=${displayChoice}`
  );
  if (!res.ok) throw new Error("Failed to fetch analytics");

  const response: AnalyticsApiResponse = await res.json();

  if (!response.success) {
    throw new Error(response.error || "Failed to fetch analytics");
  }

  return response.data;
};

export default function AnalyticsPage({
  params,
}: {
  params: Promise<{ club_id: string }>;
}) {
  const { club_id } = use(params);
  const [displayChoice, setDisplayChoice] = useState<
    "cumulative" | "current-year"
  >("current-year");

  // Fetch analytics data with React Query
  const {
    data: analytics,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["club-analytics", club_id, displayChoice],
    queryFn: () => fetchClubAnalytics(club_id, displayChoice),
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
  });

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
          <LoadingSection loadingItem="analytics" />
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
          <ErrorSection
            section_name="Analytics"
            error={error instanceof Error ? error.message : "Unknown error"}
          />
        </div>
      </div>
    );
  }

  // No data
  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
          <div className="text-center py-12">
            <ChartBar className="h-12 w-12 mx-auto text-gray-400" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-50">
              No Analytics Available
            </h3>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Analytics will appear once you have events with attendance and
              engagement data.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Destructure analytics data
  const {
    metrics,
    attendanceOverTime,
    engagementOverTime,
    eventFrequency,
    attendanceByEventType,
    engagementByEventType,
    eventTypeDistribution,
    costEfficiency,
    attendanceByLocation,
    attendanceByTimeOfDay,
    budgetAllocation,
  } = analytics;

  // Value formatters
  const dollarFormatter = (value: number) =>
    `$${Intl.NumberFormat("us").format(value)}`;
  const numberFormatter = (value: number) =>
    Intl.NumberFormat("us").format(value);
  const decimalFormatter = (value: number) => value.toFixed(2);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        {/* Header with extra top padding to avoid navbar overlap */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3 text-gray-900 dark:text-gray-50">
              <ChartBar className="h-8 w-8" />
              Analytics
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Gain insights into your club&apos;s performance and member
              engagement
            </p>
          </div>
          <Select
            value={displayChoice}
            defaultValue="current-year"
            onValueChange={(value) =>
              setDisplayChoice(value as "cumulative" | "current-year")
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current-year">Current Year</SelectItem>
              <SelectItem value="cumulative">Cumulative</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Avg. Attendance"
            value={Math.round(metrics.averageAttendance).toString()}
            change={`${metrics.attendanceTrend > 0 ? "+" : ""}${
              metrics.attendanceTrend
            }%`}
            icon={<Users className="h-5 w-5" />}
            trend={metrics.attendanceTrend >= 0 ? "up" : "down"}
          />
          <MetricCard
            title="Engagement Score"
            value={Math.round(metrics.averageEngagementScore).toString()}
            change={`${metrics.engagementTrend > 0 ? "+" : ""}${
              metrics.engagementTrend
            }%`}
            icon={<TrendingUp className="h-5 w-5" />}
            trend={metrics.engagementTrend >= 0 ? "up" : "down"}
          />
          <MetricCard
            title="Total Budget Used"
            value={dollarFormatter(metrics.totalBudget)}
            change={`${metrics.budgetTrend > 0 ? "+" : ""}${
              metrics.budgetTrend
            }%`}
            icon={<DollarSign className="h-5 w-5" />}
            trend={metrics.budgetTrend >= 0 ? "up" : "down"}
          />
          <MetricCard
            title="Events This Month"
            value={metrics.eventsThisMonth.toString()}
            change={`${metrics.eventsTrend > 0 ? "+" : ""}${
              metrics.eventsTrend
            }`}
            icon={<Calendar className="h-5 w-5" />}
            trend={metrics.eventsTrend >= 0 ? "up" : "down"}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attendance Over Time - Line Chart */}
          <ChartCard
            title="Attendance Over Time"
            description="Track attendance trends throughout the year"
          >
            <LineChart
              data={attendanceOverTime}
              index="month"
              categories={["attendance"]}
              colors={["blue"]}
              valueFormatter={numberFormatter}
              yAxisWidth={48}
              showLegend={false}
              className="h-80"
            />
          </ChartCard>

          {/* Engagement Score Over Time - Line Chart */}
          <ChartCard
            title="Engagement Score Trends"
            description="Member engagement levels over time (1-100 scale)"
          >
            <LineChart
              data={engagementOverTime}
              index="month"
              categories={["engagement"]}
              colors={["emerald"]}
              valueFormatter={numberFormatter}
              yAxisWidth={48}
              showLegend={false}
              minValue={0}
              maxValue={100}
              className="h-80"
            />
          </ChartCard>

          {/* Attendance by Event Type - Bar Chart */}
          <ChartCard
            title="Average Attendance by Event Type"
            description="Which event types attract the most attendees?"
          >
            <BarChart
              data={attendanceByEventType}
              index="eventType"
              categories={["averageAttendance"]}
              colors={["violet"]}
              valueFormatter={numberFormatter}
              yAxisWidth={48}
              showLegend={false}
              className="h-80"
            />
          </ChartCard>

          {/* Engagement Score by Event Type - Bar Chart */}
          <ChartCard
            title="Engagement Score by Event Type"
            description="How engaged are members at different event types?"
          >
            <BarChart
              data={engagementByEventType}
              index="eventType"
              categories={["engagementScore"]}
              colors={["emerald"]}
              valueFormatter={numberFormatter}
              yAxisWidth={48}
              showLegend={false}
              minValue={0}
              maxValue={100}
              className="h-80"
            />
          </ChartCard>

          {/* Event Type Distribution - Donut Chart */}
          <ChartCard
            title="Event Type Distribution"
            description="Breakdown of events by category"
          >
            <div className="flex items-center justify-center h-80">
              {eventTypeDistribution.length > 0 ? (
                <>
                  <DonutChart
                    data={eventTypeDistribution}
                    category="category"
                    value="count"
                    colors={["blue", "cyan", "violet", "fuchsia", "amber"]}
                    className="h-64 w-64"
                    showLabel={true}
                    label={eventTypeDistribution
                      .reduce((sum, item) => sum + item.count, 0)
                      .toString()}
                  />
                  <div className="ml-8 space-y-2">
                    {eventTypeDistribution.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div
                          className={`h-3 w-3 rounded-full ${
                            idx === 0
                              ? "bg-blue-500"
                              : idx === 1
                              ? "bg-cyan-500"
                              : idx === 2
                              ? "bg-violet-500"
                              : idx === 3
                              ? "bg-fuchsia-500"
                              : "bg-amber-500"
                          }`}
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {item.category}: {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-gray-500">No event data available</p>
              )}
            </div>
          </ChartCard>

          {/* Budget Allocation - Donut Chart */}
          <ChartCard
            title="Budget Allocation"
            description="How your club budget is distributed"
          >
            <div className="flex items-center justify-center h-80">
              {budgetAllocation.length > 0 &&
              budgetAllocation.some((item) => item.amount > 0) ? (
                <>
                  <DonutChart
                    data={budgetAllocation}
                    category="category"
                    value="amount"
                    colors={["emerald", "blue", "violet", "amber", "pink"]}
                    valueFormatter={dollarFormatter}
                    className="h-64 w-64"
                    showLabel={true}
                  />
                  <div className="ml-8 space-y-2">
                    {budgetAllocation.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div
                          className={`h-3 w-3 rounded-full ${
                            idx === 0
                              ? "bg-emerald-500"
                              : idx === 1
                              ? "bg-blue-500"
                              : idx === 2
                              ? "bg-violet-500"
                              : idx === 3
                              ? "bg-amber-500"
                              : "bg-pink-500"
                          }`}
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {item.category}: {dollarFormatter(item.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-gray-500">No budget data available</p>
              )}
            </div>
          </ChartCard>

          {/* Engagement & Attendance Correlation - Dual Line Chart */}
          <ChartCard
            title="Engagement & Attendance Correlation"
            description="How engagement scores align with attendance"
          >
            <LineChart
              data={engagementOverTime}
              index="month"
              categories={["engagement", "attendance"]}
              colors={["emerald", "blue"]}
              valueFormatter={numberFormatter}
              yAxisWidth={48}
              className="h-80"
            />
          </ChartCard>

          {/* Monthly Event Frequency - Bar Chart */}
          <ChartCard
            title="Monthly Event Frequency"
            description="Number of events hosted each month"
          >
            <BarChart
              data={eventFrequency}
              index="month"
              categories={["events"]}
              colors={["cyan"]}
              valueFormatter={numberFormatter}
              yAxisWidth={48}
              showLegend={false}
              className="h-80"
            />
          </ChartCard>

          {/* Attendance by Location - Bar Chart */}
          {attendanceByLocation.length > 0 && (
            <ChartCard
              title="Attendance by Location"
              description="Which venues attract the most attendees?"
            >
              <BarChart
                data={attendanceByLocation}
                index="location"
                categories={["attendance"]}
                colors={["violet"]}
                valueFormatter={numberFormatter}
                yAxisWidth={80}
                showLegend={false}
                className="h-80"
              />
            </ChartCard>
          )}

          {/* Engagement by Location - Bar Chart */}
          {attendanceByLocation.length > 0 && (
            <ChartCard
              title="Engagement Score by Location"
              description="Member engagement levels across different venues"
            >
              <BarChart
                data={attendanceByLocation}
                index="location"
                categories={["engagementScore"]}
                colors={["emerald"]}
                valueFormatter={numberFormatter}
                yAxisWidth={80}
                showLegend={false}
                minValue={0}
                maxValue={100}
                className="h-80"
              />
            </ChartCard>
          )}

          {/* Attendance by Time of Day - Bar Chart */}
          {attendanceByTimeOfDay.length > 0 && (
            <ChartCard
              title="Attendance by Time of Day"
              description="When do members prefer to attend events?"
            >
              <BarChart
                data={attendanceByTimeOfDay}
                index="timeSlot"
                categories={["attendance"]}
                colors={["blue"]}
                valueFormatter={numberFormatter}
                yAxisWidth={48}
                showLegend={false}
                className="h-80"
              />
            </ChartCard>
          )}

          {/* Engagement by Time of Day - Bar Chart */}
          {attendanceByTimeOfDay.length > 0 && (
            <ChartCard
              title="Engagement by Time of Day"
              description="How engaged are members at different times?"
            >
              <BarChart
                data={attendanceByTimeOfDay}
                index="timeSlot"
                categories={["engagementScore"]}
                colors={["emerald"]}
                valueFormatter={numberFormatter}
                yAxisWidth={48}
                showLegend={false}
                minValue={0}
                maxValue={100}
                className="h-80"
              />
            </ChartCard>
          )}

          {/* Cost Efficiency - Bar Chart */}
          {costEfficiency.length > 0 && (
            <ChartCard
              title="Cost Efficiency by Event Type"
              description="Attendance per dollar spent (higher is better)"
            >
              <BarChart
                data={costEfficiency}
                index="eventType"
                categories={["attendancePerDollar"]}
                colors={["amber"]}
                valueFormatter={decimalFormatter}
                yAxisWidth={48}
                showLegend={false}
                className="h-80"
              />
            </ChartCard>
          )}

          {/* Event Performance Overview - Multi-category Bar Chart */}
          {engagementByEventType.length > 0 && (
            <ChartCard
              title="Event Performance Overview"
              description="Attendance and engagement by event type"
            >
              <BarChart
                data={engagementByEventType}
                index="eventType"
                categories={["averageAttendance", "engagementScore"]}
                colors={["blue", "emerald"]}
                valueFormatter={numberFormatter}
                yAxisWidth={48}
                className="h-80"
              />
            </ChartCard>
          )}
        </div>
      </div>
    </div>
  );
}

// Metric Card Component
// Metric Card Component
function MetricCard({
  title,
  value,
  change,
  icon,
  trend,
}: {
  title: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  trend: "up" | "down";
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-gray-500 dark:text-gray-400">{icon}</div>
        <span
          className={`text-sm font-medium ${
            trend === "up"
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {change}
        </span>
      </div>
      <div className="mt-4">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
          {value}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{title}</p>
      </div>
    </div>
  );
}

// Chart Card Component
function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-50">
          {title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {description}
        </p>
      </div>
      {children}
    </div>
  );
}
