import pytest
from datetime import date, datetime

from app.utils import year_helpers as yh


def test_is_valid_year_string_basic():
    assert yh.is_valid_year_string("2024-2025") is True
    assert yh.is_valid_year_string("2024-2026") is False
    assert yh.is_valid_year_string("not-a-year") is False
    # non-string should safely return False
    assert yh.is_valid_year_string(None) is False


def test_year_string_to_bounds_standard():
    start, end = yh.year_string_to_bounds("2024-2025")
    assert isinstance(start, str) and isinstance(end, str)
    assert start == f"2024-{yh.CLUB_YEAR_START_DATE}T00:00:00Z"
    assert end == f"2025-{yh.CLUB_YEAR_END_DATE}T23:59:59Z"


def test_year_string_to_bounds_current_matches_academic_logic():
    # Use the module's academic-year logic to compute expected bounds
    start, end = yh.year_string_to_bounds("current")
    today = datetime.utcnow().date()
    start_y, end_y = yh._academic_year_for_date(today)
    assert start == f"{start_y}-{yh.CLUB_YEAR_START_DATE}T00:00:00Z"
    assert end == f"{end_y}-{yh.CLUB_YEAR_END_DATE}T23:59:59Z"


def test_year_string_to_bounds_invalid_inputs_raise():
    with pytest.raises(ValueError):
        yh.year_string_to_bounds("2024-2026")

    with pytest.raises(ValueError):
        yh.year_string_to_bounds("foobar")

    with pytest.raises(ValueError):
        yh.year_string_to_bounds(12345)


def test_academic_year_for_date_edges():
    # On the exact start boundary -> belongs to that start year
    # Default start is 08-01 (Aug 1)
    assert yh._academic_year_for_date(date(2024, 8, 1)) == (2024, 2025)
    # Day before the boundary -> part of previous academic year
    assert yh._academic_year_for_date(date(2024, 7, 31)) == (2023, 2024)


def test_whitespace_and_case_insensitivity():
    assert yh.is_valid_year_string(" 2024-2025 ") is True
    # 'CURRENT' with spaces and mixed case should work
    start, end = yh.year_string_to_bounds(" Current ")
    assert isinstance(start, str) and isinstance(end, str)
