"""
Tests for the users routes and endpoints.
"""
from http import client
import pytest
from flask import json
from unittest.mock import MagicMock, patch

class TestUsersRoutes:
	# this test kept giving me issues with the mocking so i commented out for now
	
	def test_get_user_clubs_success(self, client, mock_supabase, mocker):
		"""Test GET /api/users/me/clubs returns user's clubs successfully."""
		# Patch auth helpers to return a user id
		mocker.patch('app.routes.users.require_auth_and_membership', return_value='abc123')

		# Setup mock data for the two chained queries
		# First call: club_membership
		mock_memberships = [
			{'user_id': 'abc123', 'club_id': 1},
			{'user_id': 'abc123', 'club_id': 2}
		]
		# Second call: clubs
		mock_clubs = [
			{'id': 1, 'name': 'Chess Club', 'description': 'Play chess'},
			{'id': 2, 'name': 'Coding Club', 'description': 'Learn to code'}
		]

		# Setup the mock chain for both queries in order
		mock_supabase.table.return_value.select.return_value.eq.return_value.execute.return_value.data = mock_memberships
		mock_supabase.table.return_value.select.return_value.in_.return_value.execute.return_value.data = mock_clubs

		# Make request
		response = client.get('/api/users/me/clubs')

		assert response.status_code == 200
		assert response.content_type == 'application/json'
		data = json.loads(response.data)
		assert len(data) == 2
		assert data[0]['name'] == 'Chess Club'
		assert data[1]['name'] == 'Coding Club'


	def test_update_user_success(self, client, mock_supabase, mocker):
		"""Test PUT /api/users/me updates the user successfully."""
		mocker.patch('app.routes.users.require_auth_and_membership', return_value='abc123')

		# Prepare the upsert response
		mock_response = MagicMock()
		mock_response.error = None
		mock_response.data = [{'id': 'abc123', 'display_name': 'New Name'}]
		mock_supabase.table.return_value.upsert.return_value.execute.return_value = mock_response

		response = client.put('/api/users/me/display-name', json={'displayName': 'New Name'})

		assert response.status_code == 200
		data = json.loads(response.data)
		assert isinstance(data, list)
		assert data[0]['display_name'] == 'New Name'


	def test_update_user_no_fields(self, client, mock_supabase, mocker):
		"""Test PUT /api/users/me with no updatable fields returns 400."""
		mocker.patch('app.routes.users.require_auth_and_membership', return_value='abc123')

		response = client.put('/api/users/me/display-name', json={})
		assert response.status_code == 400
