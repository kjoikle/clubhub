import jwt
import json
import pytest
from flask import Flask
from unittest.mock import MagicMock, patch

from app.utils import auth_helpers as ah


def make_token(payload: dict) -> str:
    # create a JWT; signature verification is disabled in decode in helpers
    return jwt.encode(payload, "secret", algorithm="HS256")


def test_is_user_in_club_true(monkeypatch):
    mock_resp = MagicMock()
    mock_resp.data = [{'id': 1}]
    mock_client = MagicMock()
    mock_client.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = mock_resp
    monkeypatch.setattr(ah, 'anon_supabase', mock_client)

    assert ah.is_user_in_club('user1', 1) is True


def test_is_user_in_club_false(monkeypatch):
    mock_resp = MagicMock()
    mock_resp.data = None
    mock_client = MagicMock()
    mock_client.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = mock_resp
    monkeypatch.setattr(ah, 'anon_supabase', mock_client)

    assert ah.is_user_in_club('user1', 1) is False


def test_get_bearer_token_and_get_user_id_from_token(app):
    token = make_token({'sub': 'user-xyz'})
    with app.test_request_context(headers={"Authorization": f"Bearer {token}"}):
        got = ah.get_bearer_token()
        assert got == token
        uid = ah.get_user_id_from_token(token)
        assert uid == 'user-xyz'


def test_require_auth_and_membership_no_token(app):
    with app.test_request_context():
        with pytest.raises(Exception) as exc:
            ah.require_auth_and_membership()
        assert getattr(exc.value, 'code', 401) == 401


def test_require_auth_and_membership_no_user_in_token(app):
    token = make_token({'no_sub': True})
    with app.test_request_context(headers={"Authorization": f"Bearer {token}"}):
        with pytest.raises(Exception) as exc:
            ah.require_auth_and_membership()
        assert getattr(exc.value, 'code', 401) == 401


def test_require_auth_and_membership_not_member(app, monkeypatch):
    token = make_token({'sub': 'user-1'})
    monkeypatch.setattr(ah, 'is_user_in_club', lambda u, c: False)
    with app.test_request_context(headers={"Authorization": f"Bearer {token}"}):
        with pytest.raises(Exception) as exc:
            ah.require_auth_and_membership(5)
        assert getattr(exc.value, 'code', 403) == 403


def test_require_auth_and_membership_success(app, monkeypatch):
    token = make_token({'sub': 'user-1'})
    monkeypatch.setattr(ah, 'is_user_in_club', lambda u, c: True)
    with app.test_request_context(headers={"Authorization": f"Bearer {token}"}):
        uid = ah.require_auth_and_membership(5)
        assert uid == 'user-1'
