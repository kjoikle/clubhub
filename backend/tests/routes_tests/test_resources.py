"""
Tests for the resources (alumni) routes and endpoints.
"""
import pytest
from flask import json
from unittest.mock import MagicMock, patch

class TestResourcesRoutes:
    # --- Accounts Endpoints Tests ---
    def test_get_accounts_success(self, client, mock_supabase, mocker):
        """Test GET /api/clubs/<club_id>/resources/accounts returns accounts successfully."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_accounts = [
            {'id': '1', 'platform': 'Instagram', 'username': 'insta_user', 'club_id': 1},
            {'id': '2', 'platform': 'Gmail', 'username': 'gmail_user', 'club_id': 1}
        ]
        mock_supabase.table.return_value.select.return_value.eq.return_value.execute.return_value.data = mock_accounts
        response = client.get('/api/clubs/1/resources/accounts')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 2
        assert data[0]['platform'] == 'Instagram'
        assert data[1]['platform'] == 'Gmail'

    def test_get_accounts_empty(self, client, mock_supabase, mocker):
        """Test GET /api/clubs/<club_id>/resources/accounts when no accounts exist."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_supabase.table.return_value.select.return_value.eq.return_value.execute.return_value.data = None
        response = client.get('/api/clubs/1/resources/accounts')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == []

    def test_create_account_success(self, client, mock_supabase, mocker):
        """Test POST /api/clubs/<club_id>/resources/accounts creates an account successfully."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        new_account = {'platform': 'Instagram', 'username': 'insta_user'}
        mock_response = MagicMock()
        mock_response.data = [{**new_account, 'id': '3', 'club_id': 1}]
        mock_supabase.table.return_value.insert.return_value.execute.return_value = mock_response
        response = client.post('/api/clubs/1/resources/accounts', json=new_account)
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['platform'] == 'Instagram'
        assert data['club_id'] == 1

    def test_create_account_missing_field(self, client, mock_supabase, mocker):
        """Test POST /api/clubs/<club_id>/resources/accounts with missing required field."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        payload = {'username': 'insta_user'}
        response = client.post('/api/clubs/1/resources/accounts', json=payload)
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'platform' in data['error']

    def test_delete_account_success(self, client, mock_supabase, mocker):
        """Test DELETE /api/clubs/<club_id>/resources/accounts/<account_id> deletes an account successfully."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_supabase.table.return_value.delete.return_value.eq.return_value.execute.return_value.data = [{'id': '1'}]
        response = client.delete('/api/clubs/1/resources/accounts/1')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert data[0]['id'] == '1'

    def test_delete_account_not_found(self, client, mock_supabase, mocker):
        """Test DELETE /api/clubs/<club_id>/resources/accounts/<account_id> when account not found."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_supabase.table.return_value.delete.return_value.eq.return_value.execute.return_value.data = None
        response = client.delete('/api/clubs/1/resources/accounts/999')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == {}

    def test_update_account_success(self, client, mock_supabase, mocker):
        """Test PUT /api/clubs/<club_id>/resources/accounts/<account_id> updates an account successfully."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        updated_account = {'platform': 'Instagram', 'username': 'insta_user'}
        mock_response = MagicMock()
        mock_response.data = [{**updated_account, 'id': '1', 'club_id': 1}]
        mock_supabase.table.return_value.update.return_value.eq.return_value.execute.return_value = mock_response
        response = client.put('/api/clubs/1/resources/accounts/1', json=updated_account)
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['platform'] == 'Instagram'
        assert data['club_id'] == 1

    def test_update_account_missing_field(self, client, mock_supabase, mocker):
        """Test PUT /api/clubs/<club_id>/resources/accounts/<account_id> with missing required field."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        payload = {'username': 'insta_user'}
        response = client.put('/api/clubs/1/resources/accounts/1', json=payload, content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'required' in data['error']

    def test_update_account_not_found(self, client, mock_supabase, mocker):
        """Test PUT /api/clubs/<club_id>/resources/accounts/<account_id> when account not found."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_supabase.table.return_value.update.return_value.eq.return_value.execute.return_value.data = None
        updated_account = {'platform': 'Instagram', 'username': 'insta_user'}
        response = client.put('/api/clubs/1/resources/accounts/999', json=updated_account)
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Failed to update account' in data['error']
    def test_get_alums_success(self, client, mock_supabase, mocker):
        """Test GET /api/clubs/<club_id>/resources/alumni returns alumni successfully."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_alums = [
            {'id': '1', 'name': 'Alice', 'graduation_year': 2022, 'club_position': 'President', 'club_id': 1},
            {'id': '2', 'name': 'Bob', 'graduation_year': 2021, 'club_position': 'Member', 'club_id': 1}
        ]
        mock_supabase.table.return_value.select.return_value.eq.return_value.order.return_value.execute.return_value.data = mock_alums
        response = client.get('/api/clubs/1/resources/alumni')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 2
        assert data[0]['name'] == 'Alice'
        assert data[1]['name'] == 'Bob'

    def test_get_alums_empty(self, client, mock_supabase, mocker):
        """Test GET /api/clubs/<club_id>/resources/alumni when no alumni exist."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_supabase.table.return_value.select.return_value.eq.return_value.order.return_value.execute.return_value.data = None
        response = client.get('/api/clubs/1/resources/alumni')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == []

    def test_create_alum_success(self, client, mock_supabase, mocker):
        """Test POST /api/clubs/<club_id>/resources/alumni creates an alum successfully."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        new_alum = {'name': 'Charlie', 'graduation_year': 2023, 'club_position': 'Member'}
        mock_response = MagicMock()
        mock_response.data = [{**new_alum, 'id': '3', 'club_id': 1}]
        mock_supabase.table.return_value.insert.return_value.execute.return_value = mock_response
        response = client.post('/api/clubs/1/resources/alumni', json=new_alum)
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['name'] == 'Charlie'
        assert data['club_id'] == 1

    def test_create_alum_missing_field(self, client, mock_supabase, mocker):
        """Test POST /api/clubs/<club_id>/resources/alumni with missing required field."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        payload = {'graduation_year': 2023, 'club_position': 'Member'}
        response = client.post('/api/clubs/1/resources/alumni', json=payload)
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'name' in data['error']

    def test_delete_alum_success(self, client, mock_supabase, mocker):
        """Test DELETE /api/clubs/<club_id>/resources/alumni/<alum_id> deletes an alum successfully."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_supabase.table.return_value.delete.return_value.eq.return_value.execute.return_value.data = [{'id': '1'}]
        response = client.delete('/api/clubs/1/resources/alumni/1')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert data[0]['id'] == '1'

    def test_delete_alum_not_found(self, client, mock_supabase, mocker):
        """Test DELETE /api/clubs/<club_id>/resources/alumni/<alum_id> when alum not found."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_supabase.table.return_value.delete.return_value.eq.return_value.execute.return_value.data = None
        response = client.delete('/api/clubs/1/resources/alumni/999')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == {}

    def test_update_alum_success(self, client, mock_supabase, mocker):
        """Test PUT /api/clubs/<club_id>/resources/alumni/<alum_id> updates an alum successfully."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        updated_alum = {'name': 'Alice', 'graduation_year': 2022, 'club_position': 'President'}
        mock_response = MagicMock()
        mock_response.data = [{**updated_alum, 'id': '1', 'club_id': 1}]
        mock_supabase.table.return_value.update.return_value.eq.return_value.execute.return_value = mock_response
        response = client.put('/api/clubs/1/resources/alumni/1', json=updated_alum)
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['name'] == 'Alice'
        assert data['club_id'] == 1

    def test_update_alum_missing_field(self, client, mock_supabase, mocker):
        """Test PUT /api/clubs/<club_id>/resources/alumni/<alum_id> with missing required field."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        payload = {'graduation_year': 2023, 'club_position': 'Member'}
        response = client.put('/api/clubs/1/resources/alumni/1', json=payload, content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'required' in data['error']

    def test_update_alum_not_found(self, client, mock_supabase, mocker):
        """Test PUT /api/clubs/<club_id>/resources/alumni/<alum_id> when alum not found."""
        mocker.patch('app.routes.resources.require_auth_and_membership', return_value='abc123')
        mock_supabase.table.return_value.update.return_value.eq.return_value.execute.return_value.data = None
        updated_alum = {'name': 'Alice', 'graduation_year': 2022, 'club_position': 'President'}
        response = client.put('/api/clubs/1/resources/alumni/999', json=updated_alum)
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Failed to update alum' in data['error']
