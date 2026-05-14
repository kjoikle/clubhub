"""
Test configuration and fixtures for pytest.
"""
import os
import sys
import pytest
from unittest.mock import MagicMock, patch

# Add the parent directory to the path so we can import app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

@pytest.fixture
def mock_supabase():
    """Mock Supabase client for testing without database connection."""
    os.environ['NEXT_PUBLIC_SUPABASE_URL'] = 'https://test.supabase.co'
    os.environ['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY'] = 'test-key'

    # Patch get_supabase_client to return a mock client
    with patch('app.routes.clubs.get_supabase_client') as mock_get_clubs, \
         patch('app.routes.users.get_supabase_client') as mock_get_users, \
         patch('app.routes.resources.get_supabase_client') as mock_get_resources, \
         patch('app.routes.events.get_supabase_client') as mock_get_events, \
         patch('app.routes.analytics.get_supabase_client') as mock_get_analytics:
        mock_client = MagicMock()
        mock_response = MagicMock()
        mock_response.data = []
        mock_client.table.return_value.select.return_value.execute.return_value = mock_response
        mock_get_clubs.return_value = mock_client
        mock_get_users.return_value = mock_client
        mock_get_resources.return_value = mock_client
        mock_get_events.return_value = mock_client
        mock_get_analytics.return_value = mock_client

        yield mock_client

@pytest.fixture
def app(mock_supabase):
    """Create and configure a test Flask application instance."""
    from app.app import app as flask_app
    
    flask_app.config.update({
        'TESTING': True,
        'DEBUG': False,
    })
    
    yield flask_app


@pytest.fixture
def client(app):
    """Create a test client for the Flask application."""
    return app.test_client()


@pytest.fixture
def runner(app):
    """Create a test CLI runner for the Flask application."""
    return app.test_cli_runner()
