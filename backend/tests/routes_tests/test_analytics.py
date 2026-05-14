"""
Tests for the analytics routes and endpoints.
"""
import pytest
from flask import json
from unittest.mock import MagicMock, patch


class TestAnalyticsRoutes:
    """Test cases for the analytics API endpoints."""

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_success_current_year(self, mock_get_supabase, mock_auth, client):
        """Test GET /api/clubs/<id>/analytics returns analytics for current year."""
        mock_auth.return_value = 'test-user-id'

        # Mock Supabase response
        mock_supabase = MagicMock()
        mock_events = [
            {
                'id': 1,
                'club_id': 1,
                'name': 'Event 1',
                'tags': 'Social',
                'timestamp': '2025-01-15T18:00:00Z',
                'location': 'Student Center',
                'attendance': 50,
                'engagement': 85,
                'budget': 200.0,
                'is_survey_completed': True
            },
            {
                'id': 2,
                'club_id': 1,
                'name': 'Event 2',
                'tags': 'Meeting',
                'timestamp': '2025-02-20T12:00:00Z',
                'location': 'Room 101',
                'attendance': 30,
                'engagement': 70,
                'budget': 50.0,
                'is_survey_completed': True
            }
        ]
        mock_response = MagicMock()
        mock_response.data = mock_events

        # Set up the chain of method calls
        mock_supabase.table.return_value.select.return_value.eq.return_value.gte.return_value.lte.return_value.eq.return_value.order.return_value.execute.return_value = mock_response
        mock_get_supabase.return_value = mock_supabase

        response = client.get('/api/clubs/1/analytics?displayChoice=current-year')

        assert response.status_code == 200
        assert response.content_type == 'application/json'

        data = json.loads(response.data)
        assert data['success'] is True
        assert 'data' in data
        assert 'metrics' in data['data']
        assert 'attendanceOverTime' in data['data']
        assert 'eventFrequency' in data['data']

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_success_cumulative(self, mock_get_supabase, mock_auth, client):
        """Test GET /api/clubs/<id>/analytics returns cumulative analytics."""
        mock_auth.return_value = 'test-user-id'

        # Mock Supabase response
        mock_supabase = MagicMock()
        mock_events = [
            {
                'id': 1,
                'club_id': 1,
                'name': 'Event 1',
                'tags': 'Social',
                'timestamp': '2024-01-15T18:00:00Z',
                'location': 'Student Center',
                'attendance': 50,
                'engagement': 85,
                'budget': 200.0,
                'is_survey_completed': True
            }
        ]
        mock_response = MagicMock()
        mock_response.data = mock_events

        # Set up the chain for cumulative (no date filtering)
        mock_supabase.table.return_value.select.return_value.eq.return_value.eq.return_value.order.return_value.execute.return_value = mock_response
        mock_get_supabase.return_value = mock_supabase

        response = client.get('/api/clubs/1/analytics?displayChoice=cumulative')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_default_display_choice(self, mock_get_supabase, mock_auth, client):
        """Test GET /api/clubs/<id>/analytics defaults to current-year."""
        mock_auth.return_value = 'test-user-id'

        # Mock Supabase response
        mock_supabase = MagicMock()
        mock_events = [
            {
                'id': 1,
                'club_id': 1,
                'name': 'Event 1',
                'tags': 'Social',
                'timestamp': '2025-01-15T18:00:00Z',
                'location': 'Student Center',
                'attendance': 50,
                'engagement': 85,
                'budget': 200.0,
                'is_survey_completed': True
            }
        ]
        mock_response = MagicMock()
        mock_response.data = mock_events

        mock_supabase.table.return_value.select.return_value.eq.return_value.gte.return_value.lte.return_value.eq.return_value.order.return_value.execute.return_value = mock_response
        mock_get_supabase.return_value = mock_supabase

        # No displayChoice parameter
        response = client.get('/api/clubs/1/analytics')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_invalid_display_choice(self, mock_get_supabase, mock_auth, client):
        """Test GET /api/clubs/<id>/analytics with invalid displayChoice."""
        mock_auth.return_value = 'test-user-id'

        response = client.get('/api/clubs/1/analytics?displayChoice=invalid')

        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False
        assert 'Invalid displayChoice parameter' in data['error']

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_no_events(self, mock_get_supabase, mock_auth, client):
        """Test GET /api/clubs/<id>/analytics when no events exist."""
        mock_auth.return_value = 'test-user-id'

        # Mock empty Supabase response
        mock_supabase = MagicMock()
        mock_response = MagicMock()
        mock_response.data = None

        mock_supabase.table.return_value.select.return_value.eq.return_value.gte.return_value.lte.return_value.eq.return_value.order.return_value.execute.return_value = mock_response
        mock_get_supabase.return_value = mock_supabase

        response = client.get('/api/clubs/1/analytics?displayChoice=current-year')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert 'data' in data
        # Should return empty analytics structure
        assert data['data']['metrics']['averageAttendance'] == 0
        assert data['data']['metrics']['totalBudget'] == 0

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_empty_events_list(self, mock_get_supabase, mock_auth, client):
        """Test GET /api/clubs/<id>/analytics when events list is empty."""
        mock_auth.return_value = 'test-user-id'

        # Mock empty list Supabase response
        mock_supabase = MagicMock()
        mock_response = MagicMock()
        mock_response.data = []

        mock_supabase.table.return_value.select.return_value.eq.return_value.gte.return_value.lte.return_value.eq.return_value.order.return_value.execute.return_value = mock_response
        mock_get_supabase.return_value = mock_supabase

        response = client.get('/api/clubs/1/analytics?displayChoice=current-year')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        # Should return empty analytics structure
        assert data['data']['attendanceOverTime'][0]['attendance'] == 0

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_calls_supabase_correctly(self, mock_get_supabase, mock_auth, client):
        """Ensure GET analytics calls Supabase with correct parameters."""
        mock_auth.return_value = 'test-user-id'

        mock_supabase = MagicMock()
        mock_response = MagicMock()
        mock_response.data = None

        mock_supabase.table.return_value.select.return_value.eq.return_value.gte.return_value.lte.return_value.eq.return_value.order.return_value.execute.return_value = mock_response
        mock_get_supabase.return_value = mock_supabase

        client.get('/api/clubs/1/analytics?displayChoice=current-year')

        # Verify Supabase was called correctly
        mock_supabase.table.assert_called_once_with('events')
        mock_supabase.table.return_value.select.assert_called_once_with('*')

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_exception_handling(self, mock_get_supabase, mock_auth, client):
        """Test GET analytics handles exceptions gracefully."""
        mock_auth.return_value = 'test-user-id'

        # Mock Supabase to raise an exception
        mock_supabase = MagicMock()
        mock_supabase.table.side_effect = Exception("Database error")
        mock_get_supabase.return_value = mock_supabase

        response = client.get('/api/clubs/1/analytics?displayChoice=current-year')

        assert response.status_code == 500
        data = json.loads(response.data)
        assert data['success'] is False
        assert 'error' in data
        assert 'Database error' in data['error']

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_requires_auth(self, mock_get_supabase, mock_auth, client):
        """Test that analytics endpoint calls authentication."""
        mock_auth.return_value = 'test-user-id'

        mock_supabase = MagicMock()
        mock_response = MagicMock()
        mock_response.data = None

        mock_supabase.table.return_value.select.return_value.eq.return_value.gte.return_value.lte.return_value.eq.return_value.order.return_value.execute.return_value = mock_response
        mock_get_supabase.return_value = mock_supabase

        response = client.get('/api/clubs/1/analytics')

        # Verify auth was called with the club_id
        mock_auth.assert_called_once_with(1)
        assert response.status_code == 200

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_processes_event_data_correctly(self, mock_get_supabase, mock_auth, client):
        """Test that event data is processed into analytics correctly."""
        mock_auth.return_value = 'test-user-id'

        # Mock diverse event data
        mock_supabase = MagicMock()
        mock_events = [
            {
                'id': 1,
                'club_id': 1,
                'name': 'Social Event',
                'tags': 'Social',
                'timestamp': '2025-01-15T18:00:00Z',
                'location': 'Student Center',
                'attendance': 100,
                'engagement': 90,
                'budget': 500.0,
                'is_survey_completed': True
            },
            {
                'id': 2,
                'club_id': 1,
                'name': 'Workshop',
                'tags': 'Workshop',
                'timestamp': '2025-02-10T14:00:00Z',
                'location': 'Lab Room',
                'attendance': 50,
                'engagement': 85,
                'budget': 300.0,
                'is_survey_completed': True
            }
        ]
        mock_response = MagicMock()
        mock_response.data = mock_events

        mock_supabase.table.return_value.select.return_value.eq.return_value.gte.return_value.lte.return_value.eq.return_value.order.return_value.execute.return_value = mock_response
        mock_get_supabase.return_value = mock_supabase

        response = client.get('/api/clubs/1/analytics?displayChoice=current-year')

        assert response.status_code == 200
        data = json.loads(response.data)

        # Verify analytics data structure
        analytics = data['data']
        assert analytics['metrics']['averageAttendance'] == 75.0  # (100 + 50) / 2
        assert analytics['metrics']['averageEngagementScore'] == 87.5  # (90 + 85) / 2
        assert analytics['metrics']['totalBudget'] == 800.0  # 500 + 300

        # Verify event type distribution
        assert len(analytics['eventTypeDistribution']) == 2
        event_types = {item['category'] for item in analytics['eventTypeDistribution']}
        assert 'Social' in event_types
        assert 'Workshop' in event_types

    @patch('app.routes.analytics.require_auth_and_membership')
    @patch('app.routes.analytics.get_supabase_client')
    def test_get_analytics_filters_incomplete_surveys(self, mock_get_supabase, mock_auth, client):
        """Test that only events with completed surveys are included."""
        mock_auth.return_value = 'test-user-id'

        mock_supabase = MagicMock()
        mock_response = MagicMock()
        mock_response.data = []

        mock_table = MagicMock()
        mock_select = MagicMock()
        mock_eq1 = MagicMock()
        mock_gte = MagicMock()
        mock_lte = MagicMock()
        mock_eq2 = MagicMock()
        mock_order = MagicMock()

        mock_supabase.table.return_value = mock_table
        mock_table.select.return_value = mock_select
        mock_select.eq.return_value = mock_eq1
        mock_eq1.gte.return_value = mock_gte
        mock_gte.lte.return_value = mock_lte
        mock_lte.eq.return_value = mock_eq2
        mock_eq2.order.return_value = mock_order
        mock_order.execute.return_value = mock_response

        mock_get_supabase.return_value = mock_supabase

        client.get('/api/clubs/1/analytics?displayChoice=current-year')

        # Verify the second .eq() call filters by is_survey_completed
        assert mock_lte.eq.called


class TestEventClass:
    """Test cases for the Event wrapper class."""

    def test_event_initialization_with_all_fields(self):
        """Test Event class initialization with complete data."""
        from app.routes.analytics import Event

        data = {
            'id': 1,
            'club_id': 123,
            'name': 'Test Event',
            'tags': 'Social,Meeting',
            'timestamp': '2025-01-15T18:00:00Z',
            'location': 'Student Center',
            'attendance': 50,
            'engagement': 85,
            'budget': 200.0
        }

        event = Event(data)

        assert event.id == 1
        assert event.club_id == 123
        assert event.name == 'Test Event'
        assert event.event_type == 'Social,Meeting'
        assert event.timestamp == '2025-01-15T18:00:00Z'
        assert event.location == 'Student Center'
        assert event.attendance == 50
        assert event.engagement == 85
        assert event.budget == 200.0

    def test_event_initialization_with_title(self):
        """Test Event class uses 'title' if 'name' not present."""
        from app.routes.analytics import Event

        data = {
            'id': 1,
            'club_id': 123,
            'title': 'Test Event',
            'tags': 'Social',
            'timestamp': '2025-01-15T18:00:00Z',
        }

        event = Event(data)

        assert event.name == 'Test Event'

    def test_event_initialization_with_missing_fields(self):
        """Test Event class handles missing optional fields."""
        from app.routes.analytics import Event

        data = {
            'id': 1,
            'club_id': 123,
            'timestamp': '2025-01-15T18:00:00Z',
        }

        event = Event(data)

        assert event.id == 1
        assert event.name == ''  # Default when both name and title missing
        assert event.event_type == []  # Default for tags
        assert event.location == 'Unknown'  # Default
        assert event.attendance == 0  # Default
        assert event.engagement == 0  # Default
        assert event.budget == 0  # Default

    def test_event_initialization_with_none_values(self):
        """Test Event class handles None values."""
        from app.routes.analytics import Event

        data = {
            'id': 1,
            'club_id': 123,
            'name': None,
            'tags': None,
            'timestamp': '2025-01-15T18:00:00Z',
            'location': None,
            'attendance': None,
            'engagement': None,
            'budget': None
        }

        event = Event(data)

        # When key is present with None value, .get() returns None (not the default)
        # Only when key is missing does .get() return the default value
        assert event.location is None
        assert event.attendance is None
        assert event.engagement is None
        assert event.budget is None


class TestGetEmptyAnalytics:
    """Test cases for _get_empty_analytics helper function."""

    def test_empty_analytics_structure(self):
        """Test that empty analytics returns proper structure."""
        from app.routes.analytics import _get_empty_analytics

        result = _get_empty_analytics()

        # Check all required fields are present
        assert 'metrics' in result
        assert 'attendanceOverTime' in result
        assert 'engagementOverTime' in result
        assert 'eventFrequency' in result
        assert 'attendanceByEventType' in result
        assert 'engagementByEventType' in result
        assert 'eventTypeDistribution' in result
        assert 'costEfficiency' in result
        assert 'attendanceByLocation' in result
        assert 'attendanceByTimeOfDay' in result
        assert 'budgetAllocation' in result

    def test_empty_analytics_metrics(self):
        """Test that empty analytics metrics are all zero."""
        from app.routes.analytics import _get_empty_analytics

        result = _get_empty_analytics()

        metrics = result['metrics']
        assert metrics['averageAttendance'] == 0
        assert metrics['averageEngagementScore'] == 0
        assert metrics['totalBudget'] == 0
        assert metrics['eventsThisMonth'] == 0
        assert metrics['attendanceTrend'] == 0
        assert metrics['engagementTrend'] == 0
        assert metrics['budgetTrend'] == 0
        assert metrics['eventsTrend'] == 0

    def test_empty_analytics_time_series(self):
        """Test that empty analytics includes all 12 months."""
        from app.routes.analytics import _get_empty_analytics

        result = _get_empty_analytics()

        # Check attendance over time has 12 months
        assert len(result['attendanceOverTime']) == 12
        assert all(item['attendance'] == 0 for item in result['attendanceOverTime'])

        # Check engagement over time has 12 months
        assert len(result['engagementOverTime']) == 12
        assert all(item['engagement'] == 0 for item in result['engagementOverTime'])
        assert all(item['attendance'] == 0 for item in result['engagementOverTime'])

        # Check event frequency has 12 months
        assert len(result['eventFrequency']) == 12
        assert all(item['events'] == 0 for item in result['eventFrequency'])

    def test_empty_analytics_empty_arrays(self):
        """Test that empty analytics has empty arrays for type-based data."""
        from app.routes.analytics import _get_empty_analytics

        result = _get_empty_analytics()

        assert result['attendanceByEventType'] == []
        assert result['engagementByEventType'] == []
        assert result['eventTypeDistribution'] == []
        assert result['costEfficiency'] == []
        assert result['attendanceByLocation'] == []
        assert result['attendanceByTimeOfDay'] == []

    def test_empty_analytics_budget_allocation(self):
        """Test that empty analytics includes budget allocation placeholder."""
        from app.routes.analytics import _get_empty_analytics

        result = _get_empty_analytics()

        assert len(result['budgetAllocation']) == 1
        assert result['budgetAllocation'][0]['category'] == 'Events'
        assert result['budgetAllocation'][0]['amount'] == 0
