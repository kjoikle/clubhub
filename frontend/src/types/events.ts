/**
 * Event types for the ClubHub application
 */

export type EventTag =
  | "meeting"
  | "social"
  | "workshop"
  | "fundraiser"
  | "other";

export const EVENT_TAGS: { value: EventTag; label: string }[] = [
  { value: "meeting", label: "Meeting" },
  { value: "social", label: "Social" },
  { value: "workshop", label: "Workshop" },
  { value: "fundraiser", label: "Fundraiser" },
  { value: "other", label: "Other" },
];

// Event interface matches database schema directly (like Alumni)
export interface Event {
  id: string;
  club_id?: string;
  title: string;
  description: string;
  timestamp: string; // ISO 8601 timestamp
  location: string;
  tags: string; // Comma-separated string of tags
  attendance?: number;
  budget?: number;
  engagement?: number;
  comments?: string;
  created_at?: string;
  is_survey_completed?: boolean;
}
