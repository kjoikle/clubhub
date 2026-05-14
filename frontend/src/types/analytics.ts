/**
 * Analytics Data Types
 *
 * These interfaces define the shape of data returned from the analytics API.
 * The Flask backend should process raw event data and return data matching these types.
 */

// Event type constants (shared between frontend and backend)
export const EVENT_TYPES = [
  "Meeting",
  "Social",
  "Workshop",
  "Fundraiser",
  "Other",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

// ============================================================================
// Time-based Analytics
// ============================================================================

export interface TimeSeriesDataPoint {
  month: string; // e.g., "Jan", "Feb", "Mar"
  attendance: number;
}

export interface EngagementTimeSeriesDataPoint {
  month: string;
  engagement: number; // 1-100 scale
  attendance: number;
}

export interface EventFrequencyDataPoint {
  month: string;
  events: number; // count of events that month
}

// ============================================================================
// Event Type Analytics
// ============================================================================

export interface AttendanceByEventType {
  eventType: EventType;
  averageAttendance: number;
  totalEvents: number;
}

export interface EngagementByEventType {
  eventType: EventType;
  engagementScore: number; // 1-100 scale
  averageAttendance: number;
}

export interface EventTypeDistribution {
  category: EventType;
  count: number; // total number of events of this type
}

export interface CostEfficiency {
  eventType: EventType;
  attendancePerDollar: number; // attendance / total spent
  totalSpent: number;
}

// ============================================================================
// Location Analytics
// ============================================================================

export interface LocationAnalytics {
  location: string;
  attendance: number; // total attendance at this location
  engagementScore: number; // average engagement score (1-100)
}

// ============================================================================
// Time of Day Analytics
// ============================================================================

export type TimeSlot =
  | "Morning (8-11am)"
  | "Lunch (11am-2pm)"
  | "Afternoon (2-5pm)"
  | "Evening (5-8pm)"
  | "Night (8-11pm)";

export interface TimeOfDayAnalytics {
  timeSlot: TimeSlot;
  attendance: number; // total attendance during this time slot
  engagementScore: number; // average engagement (1-100)
}

// ============================================================================
// Budget Analytics
// ============================================================================

export interface BudgetAllocation {
  category: string; // e.g., "Events", "Marketing", "Food & Catering"
  amount: number; // dollar amount allocated
}

// ============================================================================
// Key Metrics (Summary Statistics)
// ============================================================================

export interface KeyMetrics {
  averageAttendance: number;
  averageEngagementScore: number; // 1-100
  totalBudget: number;
  eventsThisMonth: number;
  // Trend indicators (percentage change from previous period)
  attendanceTrend: number; // e.g., 8 means +8%
  engagementTrend: number;
  budgetTrend: number;
  eventsTrend: number;
}

// ============================================================================
// Master Analytics Response
// ============================================================================

/**
 * Complete analytics data returned from the API
 *
 * Backend endpoint: GET /api/clubs/{club_id}/analytics
 *
 * This endpoint should:
 * 1. Fetch all events for the club from the database
 * 2. Process events to calculate all metrics
 * 3. Return data matching this interface
 */
export interface ClubAnalytics {
  // Summary metrics
  metrics: KeyMetrics;

  // Time series data
  attendanceOverTime: TimeSeriesDataPoint[];
  engagementOverTime: EngagementTimeSeriesDataPoint[];
  eventFrequency: EventFrequencyDataPoint[];

  // Event type breakdowns
  attendanceByEventType: AttendanceByEventType[];
  engagementByEventType: EngagementByEventType[];
  eventTypeDistribution: EventTypeDistribution[];
  costEfficiency: CostEfficiency[];

  // Location analysis
  attendanceByLocation: LocationAnalytics[];

  // Time of day analysis
  attendanceByTimeOfDay: TimeOfDayAnalytics[];

  // Budget
  budgetAllocation: BudgetAllocation[];
}

// ============================================================================
// Helper Types for Backend Processing
// ============================================================================

/**
 * API Response wrapper
 */
export interface AnalyticsApiResponse {
  success: boolean;
  data: ClubAnalytics;
  error?: string;
}
