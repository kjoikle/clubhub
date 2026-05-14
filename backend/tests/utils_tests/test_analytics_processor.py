"""
Tests for analytics_processor utility functions.
"""
import pytest
from datetime import datetime
from unittest.mock import MagicMock

from app.utils.analytics_processor import (
    get_time_slot,
    process_club_analytics,
    _calculate_key_metrics,
    _calculate_attendance_over_time,
    _calculate_engagement_over_time,
    _calculate_event_frequency,
    _calculate_attendance_by_event_type,
    _calculate_engagement_by_event_type,
    _calculate_event_type_distribution,
    _calculate_cost_efficiency,
    _calculate_attendance_by_location,
    _calculate_attendance_by_time_of_day,
    _calculate_budget_allocation,
)


class TestGetTimeSlot:
    """Test cases for get_time_slot function."""

    def test_morning_slot(self):
        """Test hours in morning time slot."""
        assert get_time_slot(8) == "Morning (8-11am)"
        assert get_time_slot(9) == "Morning (8-11am)"
        assert get_time_slot(10) == "Morning (8-11am)"

    def test_lunch_slot(self):
        """Test hours in lunch time slot."""
        assert get_time_slot(11) == "Lunch (11am-2pm)"
        assert get_time_slot(12) == "Lunch (11am-2pm)"
        assert get_time_slot(13) == "Lunch (11am-2pm)"

    def test_afternoon_slot(self):
        """Test hours in afternoon time slot."""
        assert get_time_slot(14) == "Afternoon (2-5pm)"
        assert get_time_slot(15) == "Afternoon (2-5pm)"
        assert get_time_slot(16) == "Afternoon (2-5pm)"

    def test_evening_slot(self):
        """Test hours in evening time slot."""
        assert get_time_slot(17) == "Evening (5-8pm)"
        assert get_time_slot(18) == "Evening (5-8pm)"
        assert get_time_slot(19) == "Evening (5-8pm)"

    def test_night_slot(self):
        """Test hours in night time slot."""
        assert get_time_slot(20) == "Night (8-11pm)"
        assert get_time_slot(21) == "Night (8-11pm)"
        assert get_time_slot(22) == "Night (8-11pm)"

    def test_default_slot_early_hours(self):
        """Test hours outside defined slots default to evening."""
        assert get_time_slot(0) == "Evening (5-8pm)"
        assert get_time_slot(5) == "Evening (5-8pm)"
        assert get_time_slot(7) == "Evening (5-8pm)"

    def test_default_slot_late_hours(self):
        """Test hours outside defined slots default to evening."""
        assert get_time_slot(23) == "Evening (5-8pm)"


class TestProcessClubAnalytics:
    """Test cases for process_club_analytics main function."""

    def test_empty_events_list(self):
        """Test processing with no events."""
        result = process_club_analytics([])

        assert result['metrics']['averageAttendance'] == 0
        assert result['metrics']['averageEngagementScore'] == 0
        assert result['metrics']['totalBudget'] == 0
        assert result['metrics']['eventsThisMonth'] == 0
        assert len(result['attendanceOverTime']) == 12
        assert len(result['eventFrequency']) == 12
        assert result['attendanceByEventType'] == []
        assert result['eventTypeDistribution'] == []

    def test_single_event_processing(self):
        """Test processing with a single event."""
        mock_event = MagicMock()
        mock_event.id = 1
        mock_event.timestamp = datetime(2025, 1, 15, 18, 0, 0)
        mock_event.event_type = "Social"
        mock_event.location = "Student Center"
        mock_event.attendance = 50
        mock_event.engagement = 85
        mock_event.budget = 200.0

        result = process_club_analytics([mock_event])

        # Check key metrics
        assert result['metrics']['averageAttendance'] == 50.0
        assert result['metrics']['averageEngagementScore'] == 85.0
        assert result['metrics']['totalBudget'] == 200.0

        # Check event type distribution
        assert len(result['eventTypeDistribution']) == 1
        assert result['eventTypeDistribution'][0]['category'] == 'Social'
        assert result['eventTypeDistribution'][0]['count'] == 1

    def test_multiple_events_processing(self):
        """Test processing with multiple events."""
        mock_event1 = MagicMock()
        mock_event1.id = 1
        mock_event1.timestamp = datetime(2025, 1, 15, 18, 0, 0)
        mock_event1.event_type = "Social"
        mock_event1.location = "Student Center"
        mock_event1.attendance = 50
        mock_event1.engagement = 85
        mock_event1.budget = 200.0

        mock_event2 = MagicMock()
        mock_event2.id = 2
        mock_event2.timestamp = datetime(2025, 2, 20, 12, 0, 0)
        mock_event2.event_type = "Meeting"
        mock_event2.location = "Room 101"
        mock_event2.attendance = 30
        mock_event2.engagement = 70
        mock_event2.budget = 50.0

        result = process_club_analytics([mock_event1, mock_event2])

        # Check key metrics are averaged
        assert result['metrics']['averageAttendance'] == 40.0
        assert result['metrics']['averageEngagementScore'] == 77.5
        assert result['metrics']['totalBudget'] == 250.0

        # Check event type distribution
        assert len(result['eventTypeDistribution']) == 2

    def test_event_with_comma_separated_types(self):
        """Test event with multiple comma-separated types uses first as primary."""
        mock_event = MagicMock()
        mock_event.id = 1
        mock_event.timestamp = datetime(2025, 1, 15, 18, 0, 0)
        mock_event.event_type = "Social,Meeting"
        mock_event.location = "Student Center"
        mock_event.attendance = 50
        mock_event.engagement = 85
        mock_event.budget = 200.0

        result = process_club_analytics([mock_event])

        # Should use first type (Social) as primary
        assert result['eventTypeDistribution'][0]['category'] == 'Social'

    def test_event_with_invalid_type(self):
        """Test event with invalid type defaults to 'Other'."""
        mock_event = MagicMock()
        mock_event.id = 1
        mock_event.timestamp = datetime(2025, 1, 15, 18, 0, 0)
        mock_event.event_type = "InvalidType"
        mock_event.location = "Student Center"
        mock_event.attendance = 50
        mock_event.engagement = 85
        mock_event.budget = 200.0

        result = process_club_analytics([mock_event])

        # Should default to 'Other'
        assert result['eventTypeDistribution'][0]['category'] == 'Other'

    def test_event_with_empty_type(self):
        """Test event with empty type defaults to 'Other'."""
        mock_event = MagicMock()
        mock_event.id = 1
        mock_event.timestamp = datetime(2025, 1, 15, 18, 0, 0)
        mock_event.event_type = ""
        mock_event.location = "Student Center"
        mock_event.attendance = 50
        mock_event.engagement = 85
        mock_event.budget = 200.0

        result = process_club_analytics([mock_event])

        # Should default to 'Other'
        assert result['eventTypeDistribution'][0]['category'] == 'Other'

    def test_event_with_none_type(self):
        """Test event with None type defaults to 'Other'."""
        mock_event = MagicMock()
        mock_event.id = 1
        mock_event.timestamp = datetime(2025, 1, 15, 18, 0, 0)
        mock_event.event_type = None
        mock_event.location = "Student Center"
        mock_event.attendance = 50
        mock_event.engagement = 85
        mock_event.budget = 200.0

        result = process_club_analytics([mock_event])

        # Should default to 'Other'
        assert result['eventTypeDistribution'][0]['category'] == 'Other'

    def test_event_with_iso_string_timestamp(self):
        """Test event with ISO string timestamp."""
        mock_event = MagicMock()
        mock_event.id = 1
        mock_event.timestamp = "2025-01-15T18:00:00Z"
        mock_event.event_type = "Social"
        mock_event.location = "Student Center"
        mock_event.attendance = 50
        mock_event.engagement = 85
        mock_event.budget = 200.0

        result = process_club_analytics([mock_event])

        # Should process successfully
        assert result['metrics']['averageAttendance'] == 50.0

    def test_event_with_none_values(self):
        """Test event with None values for optional fields."""
        mock_event = MagicMock()
        mock_event.id = 1
        mock_event.timestamp = datetime(2025, 1, 15, 18, 0, 0)
        mock_event.event_type = "Social"
        mock_event.location = None
        mock_event.attendance = None
        mock_event.engagement = None
        mock_event.budget = None

        result = process_club_analytics([mock_event])

        # Should use defaults
        assert result['metrics']['averageAttendance'] == 0
        assert result['metrics']['averageEngagementScore'] == 0
        assert result['metrics']['totalBudget'] == 0


class TestCalculateKeyMetrics:
    """Test cases for _calculate_key_metrics function."""

    def test_empty_events(self):
        """Test key metrics with no events."""
        result = _calculate_key_metrics([])

        assert result['averageAttendance'] == 0
        assert result['averageEngagementScore'] == 0
        assert result['totalBudget'] == 0
        assert result['eventsThisMonth'] == 0
        assert result['attendanceTrend'] == 0
        assert result['engagementTrend'] == 0
        assert result['budgetTrend'] == 0
        assert result['eventsTrend'] == 0

    def test_single_event_metrics(self):
        """Test key metrics with single event."""
        events = [{
            'month': 1,
            'attendance': 100,
            'engagement': 80,
            'budget_spent': 500.0
        }]

        result = _calculate_key_metrics(events)

        assert result['averageAttendance'] == 100.0
        assert result['averageEngagementScore'] == 80.0
        assert result['totalBudget'] == 500.0

    def test_multiple_events_averaging(self):
        """Test that metrics are properly averaged."""
        events = [
            {'month': 1, 'attendance': 100, 'engagement': 80, 'budget_spent': 500.0},
            {'month': 1, 'attendance': 50, 'engagement': 90, 'budget_spent': 300.0},
        ]

        result = _calculate_key_metrics(events)

        assert result['averageAttendance'] == 75.0  # (100 + 50) / 2
        assert result['averageEngagementScore'] == 85.0  # (80 + 90) / 2
        assert result['totalBudget'] == 800.0  # 500 + 300

    def test_current_month_count(self):
        """Test that events this month are counted correctly."""
        current_month = datetime.now().month
        events = [
            {'month': current_month, 'attendance': 100, 'engagement': 80, 'budget_spent': 500.0},
            {'month': current_month, 'attendance': 50, 'engagement': 90, 'budget_spent': 300.0},
            {'month': (current_month % 12) + 1, 'attendance': 75, 'engagement': 85, 'budget_spent': 400.0},
        ]

        result = _calculate_key_metrics(events)

        assert result['eventsThisMonth'] == 2

    def test_trend_calculation_positive(self):
        """Test trend calculation shows positive growth."""
        current_month = datetime.now().month
        last_month = current_month - 1 if current_month > 1 else 12
        prev_month = last_month - 1 if last_month > 1 else 12

        events = [
            {'month': last_month, 'attendance': 120, 'engagement': 80, 'budget_spent': 600.0},
            {'month': prev_month, 'attendance': 100, 'engagement': 70, 'budget_spent': 500.0},
        ]

        result = _calculate_key_metrics(events)

        # Should show positive trend
        assert result['attendanceTrend'] == 20.0  # (120-100)/100 * 100
        assert result['engagementTrend'] > 0

    def test_trend_calculation_negative(self):
        """Test trend calculation shows negative decline."""
        current_month = datetime.now().month
        last_month = current_month - 1 if current_month > 1 else 12
        prev_month = last_month - 1 if last_month > 1 else 12

        events = [
            {'month': last_month, 'attendance': 80, 'engagement': 60, 'budget_spent': 400.0},
            {'month': prev_month, 'attendance': 100, 'engagement': 80, 'budget_spent': 500.0},
        ]

        result = _calculate_key_metrics(events)

        # Should show negative trend
        assert result['attendanceTrend'] == -20.0  # (80-100)/100 * 100


class TestCalculateAttendanceOverTime:
    """Test cases for _calculate_attendance_over_time function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_attendance_over_time([])

        assert len(result) == 12
        assert all(item['attendance'] == 0 for item in result)

    def test_single_month_events(self):
        """Test events in a single month."""
        events = [
            {'month_name': 'Jan', 'attendance': 100},
            {'month_name': 'Jan', 'attendance': 50},
        ]

        result = _calculate_attendance_over_time(events)

        jan_data = next(item for item in result if item['month'] == 'Jan')
        assert jan_data['attendance'] == 75  # Average of 100 and 50

    def test_multiple_months(self):
        """Test events across multiple months."""
        events = [
            {'month_name': 'Jan', 'attendance': 100},
            {'month_name': 'Feb', 'attendance': 50},
            {'month_name': 'Mar', 'attendance': 75},
        ]

        result = _calculate_attendance_over_time(events)

        assert len(result) == 12
        jan_data = next(item for item in result if item['month'] == 'Jan')
        feb_data = next(item for item in result if item['month'] == 'Feb')
        mar_data = next(item for item in result if item['month'] == 'Mar')

        assert jan_data['attendance'] == 100
        assert feb_data['attendance'] == 50
        assert mar_data['attendance'] == 75


class TestCalculateEngagementOverTime:
    """Test cases for _calculate_engagement_over_time function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_engagement_over_time([])

        assert len(result) == 12
        assert all(item['engagement'] == 0 for item in result)
        assert all(item['attendance'] == 0 for item in result)

    def test_single_month_events(self):
        """Test events in a single month."""
        events = [
            {'month_name': 'Jan', 'engagement': 80, 'attendance': 100},
            {'month_name': 'Jan', 'engagement': 90, 'attendance': 50},
        ]

        result = _calculate_engagement_over_time(events)

        jan_data = next(item for item in result if item['month'] == 'Jan')
        assert jan_data['engagement'] == 85  # Average
        assert jan_data['attendance'] == 75  # Average


class TestCalculateEventFrequency:
    """Test cases for _calculate_event_frequency function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_event_frequency([])

        assert len(result) == 12
        assert all(item['events'] == 0 for item in result)

    def test_multiple_events_same_month(self):
        """Test multiple events in the same month."""
        events = [
            {'month_name': 'Jan'},
            {'month_name': 'Jan'},
            {'month_name': 'Jan'},
        ]

        result = _calculate_event_frequency(events)

        jan_data = next(item for item in result if item['month'] == 'Jan')
        assert jan_data['events'] == 3

    def test_events_across_months(self):
        """Test events distributed across months."""
        events = [
            {'month_name': 'Jan'},
            {'month_name': 'Feb'},
            {'month_name': 'Feb'},
            {'month_name': 'Mar'},
        ]

        result = _calculate_event_frequency(events)

        jan_data = next(item for item in result if item['month'] == 'Jan')
        feb_data = next(item for item in result if item['month'] == 'Feb')
        mar_data = next(item for item in result if item['month'] == 'Mar')

        assert jan_data['events'] == 1
        assert feb_data['events'] == 2
        assert mar_data['events'] == 1


class TestCalculateAttendanceByEventType:
    """Test cases for _calculate_attendance_by_event_type function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_attendance_by_event_type([])
        assert result == []

    def test_single_event_type(self):
        """Test with single event type."""
        events = [
            {'event_type': 'Social', 'attendance': 100},
            {'event_type': 'Social', 'attendance': 50},
        ]

        result = _calculate_attendance_by_event_type(events)

        assert len(result) == 1
        assert result[0]['eventType'] == 'Social'
        assert result[0]['averageAttendance'] == 75
        assert result[0]['totalEvents'] == 2

    def test_multiple_event_types(self):
        """Test with multiple event types."""
        events = [
            {'event_type': 'Social', 'attendance': 100},
            {'event_type': 'Meeting', 'attendance': 30},
            {'event_type': 'Workshop', 'attendance': 50},
        ]

        result = _calculate_attendance_by_event_type(events)

        assert len(result) == 3
        event_types = [item['eventType'] for item in result]
        assert 'Social' in event_types
        assert 'Meeting' in event_types
        assert 'Workshop' in event_types


class TestCalculateEngagementByEventType:
    """Test cases for _calculate_engagement_by_event_type function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_engagement_by_event_type([])
        assert result == []

    def test_single_event_type(self):
        """Test with single event type."""
        events = [
            {'event_type': 'Social', 'engagement': 80, 'attendance': 100},
            {'event_type': 'Social', 'engagement': 90, 'attendance': 50},
        ]

        result = _calculate_engagement_by_event_type(events)

        assert len(result) == 1
        assert result[0]['eventType'] == 'Social'
        assert result[0]['engagementScore'] == 85
        assert result[0]['averageAttendance'] == 75


class TestCalculateEventTypeDistribution:
    """Test cases for _calculate_event_type_distribution function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_event_type_distribution([])
        assert result == []

    def test_single_event_type(self):
        """Test with events of single type."""
        events = [
            {'event_type': 'Social'},
            {'event_type': 'Social'},
            {'event_type': 'Social'},
        ]

        result = _calculate_event_type_distribution(events)

        assert len(result) == 1
        assert result[0]['category'] == 'Social'
        assert result[0]['count'] == 3

    def test_multiple_event_types(self):
        """Test distribution across multiple types."""
        events = [
            {'event_type': 'Social'},
            {'event_type': 'Social'},
            {'event_type': 'Meeting'},
            {'event_type': 'Workshop'},
        ]

        result = _calculate_event_type_distribution(events)

        assert len(result) == 3
        social = next(item for item in result if item['category'] == 'Social')
        assert social['count'] == 2


class TestCalculateCostEfficiency:
    """Test cases for _calculate_cost_efficiency function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_cost_efficiency([])
        assert result == []

    def test_events_with_budget(self):
        """Test cost efficiency calculation."""
        events = [
            {'event_type': 'Social', 'attendance': 100, 'budget_spent': 200},
            {'event_type': 'Social', 'attendance': 50, 'budget_spent': 100},
        ]

        result = _calculate_cost_efficiency(events)

        assert len(result) == 1
        assert result[0]['eventType'] == 'Social'
        assert result[0]['attendancePerDollar'] == 0.5  # 150 attendance / 300 spent
        assert result[0]['totalSpent'] == 300.0

    def test_events_with_zero_budget(self):
        """Test cost efficiency with zero budget."""
        events = [
            {'event_type': 'Meeting', 'attendance': 30, 'budget_spent': 0},
        ]

        result = _calculate_cost_efficiency(events)

        assert len(result) == 1
        assert result[0]['attendancePerDollar'] == 0  # Can't divide by zero


class TestCalculateAttendanceByLocation:
    """Test cases for _calculate_attendance_by_location function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_attendance_by_location([])
        assert result == []

    def test_single_location(self):
        """Test events at single location."""
        events = [
            {'location': 'Student Center', 'attendance': 100, 'engagement': 80},
            {'location': 'Student Center', 'attendance': 50, 'engagement': 90},
        ]

        result = _calculate_attendance_by_location(events)

        assert len(result) == 1
        assert result[0]['location'] == 'Student Center'
        assert result[0]['attendance'] == 150  # Total
        assert result[0]['engagementScore'] == 85  # Average

    def test_multiple_locations(self):
        """Test events across multiple locations."""
        events = [
            {'location': 'Student Center', 'attendance': 100, 'engagement': 80},
            {'location': 'Room 101', 'attendance': 30, 'engagement': 70},
            {'location': 'Library', 'attendance': 50, 'engagement': 85},
        ]

        result = _calculate_attendance_by_location(events)

        assert len(result) == 3
        locations = [item['location'] for item in result]
        assert 'Student Center' in locations
        assert 'Room 101' in locations
        assert 'Library' in locations


class TestCalculateAttendanceByTimeOfDay:
    """Test cases for _calculate_attendance_by_time_of_day function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_attendance_by_time_of_day([])
        assert result == []

    def test_single_time_slot(self):
        """Test events in single time slot."""
        events = [
            {'hour': 18, 'attendance': 100, 'engagement': 80},
            {'hour': 19, 'attendance': 50, 'engagement': 90},
        ]

        result = _calculate_attendance_by_time_of_day(events)

        assert len(result) == 1
        assert result[0]['timeSlot'] == 'Evening (5-8pm)'
        assert result[0]['attendance'] == 150
        assert result[0]['engagementScore'] == 85

    def test_multiple_time_slots(self):
        """Test events across multiple time slots."""
        events = [
            {'hour': 9, 'attendance': 30, 'engagement': 70},   # Morning
            {'hour': 12, 'attendance': 50, 'engagement': 75},  # Lunch
            {'hour': 18, 'attendance': 100, 'engagement': 85}, # Evening
        ]

        result = _calculate_attendance_by_time_of_day(events)

        assert len(result) == 3
        time_slots = [item['timeSlot'] for item in result]
        assert 'Morning (8-11am)' in time_slots
        assert 'Lunch (11am-2pm)' in time_slots
        assert 'Evening (5-8pm)' in time_slots

    def test_time_slot_ordering(self):
        """Test that results are ordered correctly."""
        events = [
            {'hour': 18, 'attendance': 100, 'engagement': 85}, # Evening
            {'hour': 9, 'attendance': 30, 'engagement': 70},   # Morning
            {'hour': 12, 'attendance': 50, 'engagement': 75},  # Lunch
        ]

        result = _calculate_attendance_by_time_of_day(events)

        # Should be in chronological order
        assert result[0]['timeSlot'] == 'Morning (8-11am)'
        assert result[1]['timeSlot'] == 'Lunch (11am-2pm)'
        assert result[2]['timeSlot'] == 'Evening (5-8pm)'


class TestCalculateBudgetAllocation:
    """Test cases for _calculate_budget_allocation function."""

    def test_empty_events(self):
        """Test with no events."""
        result = _calculate_budget_allocation([])
        assert result == []

    def test_single_category(self):
        """Test budget for single category."""
        events = [
            {'event_type': 'Social', 'budget_spent': 200},
            {'event_type': 'Social', 'budget_spent': 100},
        ]

        result = _calculate_budget_allocation(events)

        assert len(result) == 1
        assert result[0]['category'] == 'Social'
        assert result[0]['amount'] == 300.0

    def test_multiple_categories(self):
        """Test budget across multiple categories."""
        events = [
            {'event_type': 'Social', 'budget_spent': 200},
            {'event_type': 'Meeting', 'budget_spent': 50},
            {'event_type': 'Workshop', 'budget_spent': 150},
        ]

        result = _calculate_budget_allocation(events)

        assert len(result) == 3
        categories = {item['category']: item['amount'] for item in result}
        assert categories['Social'] == 200.0
        assert categories['Meeting'] == 50.0
        assert categories['Workshop'] == 150.0

    def test_decimal_precision(self):
        """Test that amounts are rounded to 2 decimal places."""
        events = [
            {'event_type': 'Social', 'budget_spent': 123.456},
        ]

        result = _calculate_budget_allocation(events)

        assert result[0]['amount'] == 123.46
