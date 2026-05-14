"""
Tests for the events routes and endpoints.
"""
import pytest
from flask import json
from unittest.mock import MagicMock, patch


class TestEventsRoutes:
    """Test cases for the events API endpoints."""

    @patch('app.routes.events.require_auth_and_membership')
    def test_get_events_success(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<id>/events/ returns events successfully."""
        mock_auth.return_value = 'test-user-id'

        mock_events = [
            {'id': 1, 'title': 'Event 1', 'description': 'Desc', 'timestamp': '2025-01-01T12:00:00', 'location': 'Room'},
            {'id': 2, 'title': 'Event 2', 'description': 'Desc2', 'timestamp': '2025-02-01T12:00:00', 'location': 'Hall'}
        ]
        mock_supabase.table.return_value.select.return_value.eq.return_value.order.return_value.execute.return_value.data = mock_events

        response = client.get('/api/clubs/1/events/')

        assert response.status_code == 200
        assert response.content_type == 'application/json'

        data = json.loads(response.data)
        assert len(data) == 2
        assert data[0]['title'] == 'Event 1'

    @patch('app.routes.events.require_auth_and_membership')
    def test_get_events_empty(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<id>/events/ when no events exist."""
        mock_auth.return_value = 'test-user-id'

        mock_response = MagicMock()
        mock_response.data = None
        mock_supabase.table.return_value.select.return_value.eq.return_value.order.return_value.execute.return_value = mock_response

        response = client.get('/api/clubs/1/events/')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == []

    @patch('app.routes.events.require_auth_and_membership')
    def test_get_events_calls_supabase(self, mock_auth, client, mock_supabase):
        """Ensure GET events calls Supabase correctly."""
        mock_auth.return_value = 'test-user-id'

        mock_response = MagicMock()
        mock_response.data = []
        mock_supabase.table.return_value.select.return_value.eq.return_value.order.return_value.execute.return_value = mock_response

        client.get('/api/clubs/1/events/')

        mock_supabase.table.assert_called_once_with('events')
        mock_supabase.table.return_value.select.assert_called_once_with('*')

    @patch('app.routes.events.require_auth_and_membership')
    def test_create_event_success(self, mock_auth, client, mock_supabase):
        """Test POST /api/clubs/<id>/events/ creates an event successfully."""
        mock_auth.return_value = 'test-user-id'

        event_payload = {
            'title': 'New Event',
            'description': 'Something fun',
            'timestamp': '2025-03-01T10:00:00',
            'location': 'Park'
        }

        mock_response = MagicMock()
        mock_response.data = [{'id': 5, **event_payload, 'club_id': 1}]
        mock_supabase.table.return_value.insert.return_value.execute.return_value = mock_response

        response = client.post('/api/clubs/1/events/', json=event_payload)

        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'New Event'
        assert data['location'] == 'Park'

    @patch('app.routes.events.require_auth_and_membership')
    def test_create_event_missing_field(self, mock_auth, client, mock_supabase):
        """Test POST /events/ fails when a required field is missing."""
        mock_auth.return_value = 'test-user-id'

        partial_payload = {
            'title': 'Incomplete Event',
            'description': 'No timestamp',
            'location': 'Nowhere'
        }

        response = client.post('/api/clubs/1/events/', json=partial_payload)

        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'Event timestamp is required' in data['error'] or data['error'].startswith('Event')

    @patch('app.routes.events.require_auth_and_membership')
    def test_create_event_failure(self, mock_auth, client, mock_supabase):
        """Test POST /events/ returns 500 when insert fails."""
        mock_auth.return_value = 'test-user-id'

        payload = {
            'title': 'Bad Event',
            'description': 'Bad',
            'timestamp': '2025-04-01T09:00:00',
            'location': 'Beach'
        }

        mock_response = MagicMock()
        mock_response.data = None
        mock_supabase.table.return_value.insert.return_value.execute.return_value = mock_response

        response = client.post('/api/clubs/1/events/', json=payload)

        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data

    @patch('app.routes.events.require_auth_and_membership')
    def test_delete_event_success(self, mock_auth, client, mock_supabase):
        """Test DELETE /events/<id> deletes an event and returns data."""
        mock_auth.return_value = 'test-user-id'

        mock_response = MagicMock()
        mock_response.data = [{'id': 2}]
        mock_supabase.table.return_value.delete.return_value.eq.return_value.eq.return_value.execute.return_value = mock_response

        response = client.delete('/api/clubs/1/events/2')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list) or isinstance(data, dict)

    @patch('app.routes.events.require_auth_and_membership')
    def test_delete_event_not_found(self, mock_auth, client, mock_supabase):
        """Test DELETE /events/<id> when nothing is deleted returns empty object."""
        mock_auth.return_value = 'test-user-id'

        mock_response = MagicMock()
        mock_response.data = None
        mock_supabase.table.return_value.delete.return_value.eq.return_value.eq.return_value.execute.return_value = mock_response

        response = client.delete('/api/clubs/1/events/99')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == {}

    @patch('app.routes.events.require_auth_and_membership')
    def test_update_event_success(self, mock_auth, client, mock_supabase):
        """Test PUT /events/<id> updates an event successfully."""
        mock_auth.return_value = 'test-user-id'

        update_payload = {'title': 'Updated Title', 'location': 'New Place'}

        mock_response = MagicMock()
        mock_response.data = [{'id': 3, 'title': 'Updated Title', 'location': 'New Place', 'club_id': 1}]
        mock_supabase.table.return_value.update.return_value.eq.return_value.eq.return_value.execute.return_value = mock_response

        response = client.put('/api/clubs/1/events/3', json=update_payload)

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated Title'

    @patch('app.routes.events.require_auth_and_membership')
    def test_update_event_empty_field(self, mock_auth, client, mock_supabase):
        """Test PUT /events/<id> returns 400 when a provided required field is empty."""
        mock_auth.return_value = 'test-user-id'

        payload = {'title': ''}

        response = client.put('/api/clubs/1/events/3', json=payload)

        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'Event title cannot be empty' in data['error']

    @patch('app.routes.events.require_auth_and_membership')
    def test_update_event_failure(self, mock_auth, client, mock_supabase):
        """Test PUT /events/<id> returns 500 when update fails."""
        mock_auth.return_value = 'test-user-id'

        payload = {'title': 'Will Fail'}

        mock_response = MagicMock()
        mock_response.data = None
        mock_supabase.table.return_value.update.return_value.eq.return_value.eq.return_value.execute.return_value = mock_response

        response = client.put('/api/clubs/1/events/4', json=payload)

        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data

    