import os
from unittest.mock import MagicMock, patch
import pytest

from app.utils import supabase_client as sc


def test_get_bearer_token_none(app):
    with app.test_request_context():
        assert sc.get_bearer_token() is None


def test_get_bearer_token_present(app):
    with app.test_request_context(headers={"Authorization": "Bearer tok-123"}):
        assert sc.get_bearer_token() == 'tok-123'


def test_get_supabase_client_returns_anon(monkeypatch, app):
    mock_anon = MagicMock()
    monkeypatch.setattr(sc, 'anon_supabase', mock_anon)
    with app.test_request_context():
        # ensure g is clean
        client = sc.get_supabase_client()
        assert client is mock_anon


def test_get_supabase_client_creates_with_token(monkeypatch, app):
    # Patch create_client to observe it being called and returning a client
    mock_created = MagicMock()
    monkeypatch.setattr(sc, 'create_client', lambda url, key, options=None: mock_created)

    # Ensure anon_supabase exists as a fallback
    monkeypatch.setattr(sc, 'anon_supabase', MagicMock())

    with app.test_request_context(headers={"Authorization": "Bearer mytoken"}):
        # first call should create and return created client
        client = sc.get_supabase_client()
        assert client is mock_created

        # second call uses cached g.supabase
        client2 = sc.get_supabase_client()
        assert client2 is mock_created
