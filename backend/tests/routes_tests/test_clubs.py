"""
Tests for the clubs routes and endpoints.
"""
import pytest
from flask import json
from unittest.mock import MagicMock, patch
from datetime import datetime

class TestClubsRoutes:
    """Test cases for the clubs API endpoints."""
    
    def test_get_clubs_success(self, client, mock_supabase):
        """Test GET /api/clubs/ returns clubs successfully."""
        # Setup mock data on the correct mock chain
        mock_clubs = [
            {'id': 1, 'name': 'Chess Club', 'description': 'Play chess'},
            {'id': 2, 'name': 'Coding Club', 'description': 'Learn to code'}
        ]
        # Set .data on the mock returned by the fixture's chain
        mock_supabase.table.return_value.select.return_value.execute.return_value.data = mock_clubs

        # Make request
        response = client.get('/api/clubs/')

        assert response.status_code == 200
        assert response.content_type == 'application/json'

        data = json.loads(response.data)
        assert len(data) == 2
        assert data[0]['name'] == 'Chess Club'
        assert data[1]['name'] == 'Coding Club'
    
    def test_get_clubs_empty(self, client, mock_supabase):
        """Test GET /api/clubs/ when no clubs exist."""
        # Setup mock to return empty data
        mock_response = MagicMock()
        mock_response.data = None
        mock_supabase.table.return_value.select.return_value.execute.return_value = mock_response
        
        # Make request
        response = client.get('/api/clubs/')
        
        assert response.status_code == 404
        
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'No clubs found'
    
    def test_get_clubs_calls_supabase(self, client, mock_supabase):
        """Test that GET /api/clubs/ properly calls Supabase."""
        mock_response = MagicMock()
        mock_response.data = []
        mock_supabase.table.return_value.select.return_value.execute.return_value = mock_response
        
        # Make request
        client.get('/api/clubs/')
        
        # Verify Supabase was called correctly
        mock_supabase.table.assert_called_once_with('clubs')
        mock_supabase.table.return_value.select.assert_called_once_with('*')
    
    @patch('app.routes.clubs.require_auth_and_membership')
    def test_create_club_success(self, mock_auth, client, mock_supabase):
        """Test POST /api/clubs/ creates a club successfully."""
        # Mock authentication
        mock_auth.return_value = 'test-user-id'
        
        # Create a MagicMock for the club creation response
        mock_club_response = MagicMock()
        mock_club_data = [{'id': 1, 'name': 'New Club', 'description': 'Test Description'}]
        mock_club_response.data = mock_club_data
        
        # Create a MagicMock for the membership creation response
        mock_membership_response = MagicMock()
        mock_membership_data = [{'user_id': 'test-user-id', 'club_id': 1}]
        mock_membership_response.data = mock_membership_data
        
        # Setup the mock chain for club creation
        mock_supabase.table.return_value.insert.return_value.execute.side_effect = [
            mock_club_response,
            mock_membership_response
        ]

        # Make request
        response = client.post('/api/clubs/', json={
            'name': 'New Club',
            'description': 'Test Description'
        })

        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['name'] == 'New Club'
        assert data['description'] == 'Test Description'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_create_club_no_name(self, mock_auth, client, mock_supabase):
        """Test POST /api/clubs/ fails without a name."""
        mock_auth.return_value = 'test-user-id'

        response = client.post('/api/clubs/', json={
            'description': 'Test Description'
        })

        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['error'] == 'Club name is required'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_specific_club(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<club_id> returns specific club."""
        mock_auth.return_value = 'test-user-id'
        
        mock_club = {'id': 1, 'name': 'Test Club', 'description': 'A test club'}
        mock_supabase.table.return_value.select.return_value.eq.return_value.maybe_single.return_value.execute.return_value.data = mock_club

        response = client.get('/api/clubs/1')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['name'] == 'Test Club'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_generate_join_code(self, mock_auth, client, mock_supabase):
        """Test POST /api/clubs/<club_id>/generate-code generates a join code."""
        mock_auth.return_value = 'test-user-id'

        # Set up the mock responses
        mock_responses = MagicMock()
        mock_supabase.table.return_value = mock_responses

        # Mock the responses for each Supabase call
        mock_responses.select.return_value.eq.return_value.execute.side_effect = [
            MagicMock(data=[{'id': 1}]),  # Club exists check
            MagicMock(data=[]),  # Join code uniqueness check
        ]

        # Mock the update response
        mock_responses.update.return_value.eq.return_value.execute.return_value = MagicMock(
            data=[{'id': 1, 'join_code': 'ABCD1234'}]
        )

        response = client.post('/api/clubs/1/generate-code')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'join_code' in data
        assert len(data['join_code']) == 8

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_join_club_with_code_success(self, mock_auth, client, mock_supabase):
        """Test POST /api/clubs/join successfully joins a club."""
        mock_auth.return_value = 'test-user-id'
        
        # Mock finding club with join code
        mock_club = {'id': 1, 'name': 'Test Club', 'join_code': 'ABC123'}
        mock_supabase.table.return_value.select.return_value.eq.return_value.execute.return_value.data = [mock_club]
        
        # Mock membership check (not already a member)
        mock_supabase.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value.data = []
        
        # Mock adding membership
        mock_membership = {'user_id': 'test-user-id', 'club_id': 1}
        mock_supabase.table.return_value.insert.return_value.execute.return_value.data = [mock_membership]

        response = client.post('/api/clubs/join', json={'join_code': 'ABC123'})

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['message'] == 'Successfully joined club'
        assert data['club']['name'] == 'Test Club'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_years(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<club_id>/year returns club years."""
        mock_auth.return_value = 'test-user-id'
        
        mock_years = [
            {'club_id': 1, 'year': '2025-2026'},
            {'club_id': 1, 'year': '2024-2025'}
        ]
        mock_supabase.table.return_value.select.return_value.eq.return_value.order.return_value.execute.return_value.data = mock_years

        response = client.get('/api/clubs/1/year')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 2
        assert data[0]['year'] == '2025-2026'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_year_specific(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<club_id>/year/<year> returns specific year."""
        mock_auth.return_value = 'test-user-id'

        mock_year = {'club_id': 1, 'year': '2025-2026', 'budget': 1000}
        # Implementation uses .limit(1) which returns a list
        mock_supabase.table.return_value.select.return_value.eq.return_value.eq.return_value.limit.return_value.execute.return_value.data = [mock_year]

        response = client.get('/api/clubs/1/year/2025-2026')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['year'] == '2025-2026'
        assert data['budget'] == 1000

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_year_current(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<club_id>/year/current returns current year."""
        mock_auth.return_value = 'test-user-id'

        current_year = datetime.now().year
        year_str = f"{current_year}-{current_year + 1}"

        mock_year = {'club_id': 1, 'year': year_str, 'goals': 'Test goals'}
        # Implementation uses .limit(1) which returns a list
        mock_supabase.table.return_value.select.return_value.eq.return_value.eq.return_value.limit.return_value.execute.return_value.data = [mock_year]

        response = client.get('/api/clubs/1/year/current')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['year'] == year_str
        assert data['goals'] == 'Test goals'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_create_club_membership_failure(self, mock_auth, client, mock_supabase):
        """Test POST /api/clubs/ when membership insert fails after club created."""
        mock_auth.return_value = 'test-user-id'

        mock_club_response = MagicMock()
        mock_club_response.data = [{'id': 2, 'name': 'Club With Fail'}]

        # Membership response fails (no data)
        mock_membership_response = MagicMock()
        mock_membership_response.data = None

        mock_supabase.table.return_value.insert.return_value.execute.side_effect = [mock_club_response, mock_membership_response]

        response = client.post('/api/clubs/', json={'name': 'Club With Fail'})

        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Club created but failed to add you as a member'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_update_club_no_fields(self, mock_auth, client, mock_supabase):
        """Test PATCH /api/clubs/<id> with no valid fields returns 400."""
        mock_auth.return_value = 'test-user-id'

        response = client.patch('/api/clubs/1', json={})

        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['error'] == 'No valid fields to update'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_update_club_success_and_failure(self, mock_auth, client, mock_supabase):
        """Test PATCH /api/clubs/<id> success and server failure paths."""
        mock_auth.return_value = 'test-user-id'

        # Success case
        mock_update_response = MagicMock()
        mock_update_response.data = [{'id': 1, 'name': 'Updated Club'}]
        mock_supabase.table.return_value.update.return_value.eq.return_value.execute.return_value = mock_update_response

        response = client.patch('/api/clubs/1', json={'name': 'Updated Club'})
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['name'] == 'Updated Club'

        # Failure case: update returns no data
        mock_update_fail = MagicMock()
        mock_update_fail.data = None
        mock_supabase.table.return_value.update.return_value.eq.return_value.execute.return_value = mock_update_fail

        response = client.patch('/api/clubs/1', json={'name': 'Another Name'})
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_generate_join_code_failure(self, mock_auth, client, mock_supabase):
        """Simulate generate-code failing because all attempts collide."""
        mock_auth.return_value = 'test-user-id'

        # Club exists check returns data
        # First call (club exists) -> data; subsequent existing code checks always return data to force collision
        side_effects = [MagicMock(data=[{'id':1}])] + [MagicMock(data=[{'id':1}])] * 11
        mock_supabase.table.return_value.select.return_value.eq.return_value.execute.side_effect = side_effects

        response = client.post('/api/clubs/1/generate-code')

        # Expect 500 because loop will exhaust and hit else branch
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_join_club_already_member(self, mock_auth, client, mock_supabase):
        """Test joining a club with a code when already a member returns 400."""
        mock_auth.return_value = 'test-user-id'

        mock_club = {'id': 3, 'name': 'Test Club', 'join_code': 'ABC123'}
        # club lookup returns club
        mock_supabase.table.return_value.select.return_value.eq.return_value.execute.return_value.data = [mock_club]

        # membership_check returns data indicating already a member
        mock_supabase.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value.data = [ {'user_id': 'test-user-id', 'club_id': 3} ]

        response = client.post('/api/clubs/join', json={'join_code': 'ABC123'})

        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['error'] == 'Already a member of this club'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_years_empty(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<id>/year when supabase returns falsy."""
        mock_auth.return_value = 'test-user-id'

        # return a falsy response (None) to simulate no result
        mock_supabase.table.return_value.select.return_value.eq.return_value.order.return_value.execute.return_value = None

        response = client.get('/api/clubs/1/year')
        assert response.status_code == 200
        data = json.loads(response.data)
        # Should return an object or empty; code returns jsonify({})
        assert data == {}

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_year_specific_empty(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<id>/year/<year> when supabase returns empty list."""
        mock_auth.return_value = 'test-user-id'

        # Implementation uses .limit(1) which returns empty list when no data
        mock_supabase.table.return_value.select.return_value.eq.return_value.eq.return_value.limit.return_value.execute.return_value.data = []

        response = client.get('/api/clubs/1/year/2022-2023')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == {}

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_upsert_club_year_existing_record(self, mock_auth, client, mock_supabase):
        """Test PUT /api/clubs/<id>/year/<year> upserts existing record."""
        mock_auth.return_value = 'test-user-id'

        # Mock successful upsert
        updated_record = {'id': 5, 'club_id': 1, 'year': '2024-2025', 'budget': 5000, 'goals': 'New goals'}
        mock_supabase.table.return_value.upsert.return_value.execute.return_value.data = [updated_record]

        response = client.put('/api/clubs/1/year/2024-2025', json={
            'budget': 5000,
            'goals': 'New goals'
        })

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['budget'] == 5000
        assert data['goals'] == 'New goals'
        assert data['year'] == '2024-2025'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_upsert_club_year_insert_new_record(self, mock_auth, client, mock_supabase):
        """Test PUT /api/clubs/<id>/year/<year> upserts new record when none exists."""
        mock_auth.return_value = 'test-user-id'

        # Mock successful upsert (insert)
        new_record = {'id': 10, 'club_id': 1, 'year': '2025-2026', 'budget': 3000, 'members_count': 50}
        mock_supabase.table.return_value.upsert.return_value.execute.return_value.data = [new_record]

        response = client.put('/api/clubs/1/year/2025-2026', json={
            'budget': 3000,
            'members_count': 50
        })

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['budget'] == 3000
        assert data['members_count'] == 50
        assert data['year'] == '2025-2026'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_upsert_club_year_missing_body(self, mock_auth, client, mock_supabase):
        """Test PUT /api/clubs/<id>/year/<year> with empty JSON body."""
        mock_auth.return_value = 'test-user-id'

        # Send empty JSON object which will trigger the "no data" check
        response = client.put('/api/clubs/1/year/2024-2025', json={})

        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['error'] == 'Missing JSON body'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_upsert_club_year_fails(self, mock_auth, client, mock_supabase):
        """Test PUT /api/clubs/<id>/year/<year> when upsert returns no data."""
        mock_auth.return_value = 'test-user-id'

        # Mock upsert failure (no data returned)
        mock_supabase.table.return_value.upsert.return_value.execute.return_value.data = None

        response = client.put('/api/clubs/1/year/2024-2025', json={'budget': 5000})

        assert response.status_code == 500
        data = json.loads(response.data)
        assert data['error'] == 'Failed to update club year data'

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_dashboard_with_events(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<id>/dashboard returns aggregated stats for events."""
        mock_auth.return_value = 'test-user-id'

        events = [
            {'attendance': 50, 'budget': 100.0, 'engagement': 8.5},
            {'attendance': 30, 'budget': 200.0, 'engagement': 7.5},
        ]

        sel = mock_supabase.table.return_value.select.return_value
        # chain eq -> gte -> lte -> execute
        sel.eq.return_value.gte.return_value.lte.return_value.execute.return_value = MagicMock(data=events)

        response = client.get('/api/clubs/1/dashboard?year=2024-2025')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['event_count'] == 2
        assert data['total_budget'] == 300.0
        assert data['avg_attendance'] == pytest.approx(40.0)
        assert data['avg_engagement'] == pytest.approx(8.0)

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_dashboard_no_events(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<id>/dashboard when there are no events in range."""
        mock_auth.return_value = 'test-user-id'

        sel = mock_supabase.table.return_value.select.return_value
        sel.eq.return_value.gte.return_value.lte.return_value.execute.return_value = MagicMock(data=[])

        response = client.get('/api/clubs/1/dashboard?year=2024-2025')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['event_count'] == 0
        assert data['total_budget'] == 0.0
        assert data['avg_attendance'] == 0
        assert data['avg_engagement'] == 0

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_dashboard_missing_fields(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<id>/dashboard handles events with missing/null fields."""
        mock_auth.return_value = 'test-user-id'

        events = [
            {'attendance': None, 'budget': None, 'engagement': None},
            {},
        ]
        sel = mock_supabase.table.return_value.select.return_value
        sel.eq.return_value.gte.return_value.lte.return_value.execute.return_value = MagicMock(data=events)

        response = client.get('/api/clubs/1/dashboard?year=2024-2025')
        assert response.status_code == 200
        data = json.loads(response.data)
        # missing values should be treated as zeros
        assert data['event_count'] == 2
        assert data['total_budget'] == 0.0
        assert data['avg_attendance'] == 0
        assert data['avg_engagement'] == 0

    @patch('app.routes.clubs.require_auth_and_membership')
    def test_get_club_dashboard_invalid_year(self, mock_auth, client, mock_supabase):
        """Test GET /api/clubs/<id>/dashboard with an invalid year string returns 500."""
        mock_auth.return_value = 'test-user-id'

        # no need to set up supabase; the route should error before querying
        response = client.get('/api/clubs/1/dashboard?year=invalid-year')
        assert response.status_code == 400
