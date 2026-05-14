/**
 * Validates that an event date/time is not in the past
 */
export function validateEventDateTime(
  date: string,
  time: string
): { isValid: boolean; error?: string } {
  const eventDateTime = new Date(`${date}T${time}`);
  const now = new Date();

  // Set both dates to start of day for date-only comparison
  const eventDateOnly = new Date(
    eventDateTime.getFullYear(),
    eventDateTime.getMonth(),
    eventDateTime.getDate()
  );
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (eventDateOnly < today) {
    return {
      isValid: false,
      error: "Event date cannot be in the past",
    };
  }

  // If it's today, check if the time is in the future
  if (eventDateOnly.getTime() === today.getTime()) {
    if (eventDateTime <= now) {
      return {
        isValid: false,
        error: "Event time must be in the future",
      };
    }
  }

  return { isValid: true };
}
