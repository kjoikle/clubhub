"""Helpers for parsing and converting club year strings to timestamp bounds.

The project defines a club year using `CLUB_YEAR_START_DATE` and
`CLUB_YEAR_END_DATE`. For example, with a start of Aug 1 and end of Jun 30,
the academic year "2024-2025" should map to
  start: 2024-08-01T00:00:00Z
  end:   2025-06-30T23:59:59Z

The helper `year_string_to_bounds(year_str)` implements this behaviour and
`is_valid_year_string(year_str)` validates the input format.
"""

from datetime import datetime, date
import re
from typing import Tuple


CLUB_YEAR_START_DATE = "08-01"  # month-day for start (MM-DD)
CLUB_YEAR_END_DATE = "06-30"    # month-day for end (MM-DD)


_YEAR_RE = re.compile(r"^(\d{4})-(\d{4})$")


def is_valid_year_string(year_str: str) -> bool:
	"""Return True if `year_str` is of the form YYYY-YYYY and the second year
	is the first year + 1.

	Examples:
	  is_valid_year_string("2024-2025") -> True
	  is_valid_year_string("2024-2026") -> False
	"""
	if not isinstance(year_str, str):
		return False
	m = _YEAR_RE.match(year_str.strip())
	if not m:
		return False
	start_y = int(m.group(1))
	end_y = int(m.group(2))
	return end_y == start_y + 1


def _academic_year_for_date(dt: date) -> Tuple[int, int]:
	"""Return (start_year, end_year) for the academic year that contains dt.

	Uses CLUB_YEAR_START_DATE to determine the boundary. If the date is on or
	after the start-month/day in a calendar year, that calendar year is the
	start year; otherwise the start year is the previous calendar year.
	"""
	start_month, start_day = map(int, CLUB_YEAR_START_DATE.split("-"))
	boundary = date(dt.year, start_month, start_day)
	if dt >= boundary:
		return dt.year, dt.year + 1
	else:
		return dt.year - 1, dt.year
	
	
def get_current_academic_year() -> str:
	"""Return the current academic year string in the form YYYY-YYYY."""
	today = datetime.utcnow().date()
	start_year, end_year = _academic_year_for_date(today)
	return f"{start_year}-{end_year}"


def year_string_to_bounds(year_str: str) -> Tuple[str, str]:
	"""Convert a year string into (start_iso, end_iso) inclusive bounds.

	- If `year_str` is 'current' (case-insensitive) the current academic year is
	  computed based on today's date and `CLUB_YEAR_START_DATE`.
	- If `year_str` matches YYYY-YYYY and is valid, compute start at
	  YYYY-<CLUB_YEAR_START_DATE> 00:00:00Z and end at YYYY-<CLUB_YEAR_END_DATE>
	  23:59:59Z (where the end year is the second year in the string).
	- If the input is invalid, raise ValueError.
	"""
	if not isinstance(year_str, str):
		raise ValueError("year_str must be a string")

	s = year_str.strip().lower()
	if s == "current":
		today = datetime.utcnow().date()
		start_year, end_year = _academic_year_for_date(today)
	else:
		m = _YEAR_RE.match(year_str.strip())
		if not m:
			raise ValueError(f"Invalid year string: {year_str}")
		start_year = int(m.group(1))
		end_year = int(m.group(2))
		if end_year != start_year + 1:
			raise ValueError(f"Year range must span exactly one year: {year_str}")

	start_iso = f"{start_year}-{CLUB_YEAR_START_DATE}T00:00:00Z"
	end_iso = f"{end_year}-{CLUB_YEAR_END_DATE}T23:59:59Z"
	return start_iso, end_iso

