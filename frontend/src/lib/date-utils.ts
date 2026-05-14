/**
 * Utility functions for date and time operations
 */

/**
 * Extracts date in YYYY-MM-DD format from an ISO timestamp
 * @param timestamp - ISO 8601 timestamp string
 * @returns Date string in YYYY-MM-DD format
 */
export function getDateFromTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toISOString().split("T")[0];
}

/**
 * Extracts time in HH:MM format from an ISO timestamp
 * @param timestamp - ISO 8601 timestamp string
 * @returns Time string in HH:MM format
 */
export function getTimeFromTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Extracts time in HH:MM AM/PM format from an ISO timestamp
 * @param timestamp - ISO 8601 timestamp string
 * @returns Time string in HH:MM AM/PM format
 */
export function getTwelveHourTimeFromTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Creates an ISO timestamp from separate date and time strings
 * @param date - Date string in YYYY-MM-DD format
 * @param time - Time string in HH:MM format
 * @returns ISO 8601 timestamp string
 */
export function createTimestamp(date: string, time: string): string {
  return new Date(`${date}T${time}`).toISOString();
}

/**
 * Checks if a timestamp represents a past date/time
 * @param timestamp - ISO 8601 timestamp string
 * @returns True if the timestamp is in the past
 */
export function isPastTimestamp(timestamp: string): boolean {
  return new Date(timestamp) < new Date();
}

/**
 * Parses comma-separated tags string into an array
 * @param tags - Comma-separated tags string
 * @returns Array of tag strings
 */
export function parseTagsString(tags: string): string[] {
  return tags ? tags.split(",").filter(Boolean) : [];
}

/**
 * Joins an array of tags into a comma-separated string
 * @param tags - Array of tag strings
 * @returns Comma-separated tags string
 */
export function joinTagsArray(tags: string[]): string {
  return tags.join(",");
}
