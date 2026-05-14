"""
Tests for the main Flask application and basic endpoints.
"""
import pytest
from flask import json


class TestApp:
    """Test cases for the main Flask application."""
    
    def test_app_exists(self, app):
        """Test that the Flask app instance exists."""
        assert app is not None
    
    def test_app_is_testing(self, app):
        """Test that the app is in testing mode."""
        assert app.config['TESTING'] is True
    
    def test_get_message_endpoint(self, client):
        """Test the /api/message endpoint returns expected response."""
        response = client.get('/api/message')
        
        assert response.status_code == 200
        assert response.content_type == 'application/json'
        
        data = json.loads(response.data)
        assert 'message' in data
        assert data['message'] == 'Hello from Flask'
    
    def test_cors_headers(self, client):
        """Test that CORS headers are properly set."""
        response = client.get('/api/message')
        
        # Check if CORS headers are present
        assert 'Access-Control-Allow-Origin' in response.headers
    
    def test_invalid_endpoint(self, client):
        """Test that invalid endpoints return 404."""
        response = client.get('/api/nonexistent')
        
        assert response.status_code == 404
    
    def test_clubs_blueprint_registered(self, app):
        """Test that the clubs blueprint is registered."""
        blueprints = [bp.name for bp in app.blueprints.values()]
        assert 'clubs' in blueprints
