
from app.utils.supabase_client import get_supabase_client
from flask import Blueprint, jsonify, request
from app.utils.auth_helpers import require_auth_and_membership

users_bp = Blueprint('users', __name__, url_prefix='/api/users')

@users_bp.route('/me/clubs', methods=["GET"])
def get_user_clubs():
    user_id = require_auth_and_membership()
    supabase = get_supabase_client()

    response = supabase.table('club_membership').select('*').eq('user_id', user_id).execute()

    print("TEST: first response.data =", response.data)

    if response.data:
        club_ids = [membership['club_id'] for membership in response.data]
        response = supabase.table('clubs').select('*').in_('id', club_ids).execute()
        print("TEST: second response.data =", response.data)
        if response.data:
            return jsonify(response.data or []), 200
    else:
        return jsonify([]), 200


@users_bp.route('/me/display-name', methods=["PUT"])
def update_display_name():
    """Update only the display name for the authenticated user."""
    user_id = require_auth_and_membership()
    supabase = get_supabase_client()

    data = request.get_json(silent=True) or {}
    display_name = data.get("displayName") or data.get("display_name")
    if display_name is None:
        return jsonify({"error": "Missing displayName"}), 400

    payload = {"id": user_id, "display_name": display_name}
    response = supabase.table("users").upsert(payload, on_conflict="id").execute()

    if getattr(response, "error", None):
        return jsonify({"error": str(response.error)}), 400

    return jsonify(response.data or []), 200