from app.utils.supabase_client import get_supabase_client
from flask import Blueprint, jsonify, request
from app.utils.auth_helpers import require_auth_and_membership

events_bp = Blueprint('events', __name__, url_prefix='/api/clubs/<int:club_id>/events')

EVENTS_REQUIRED_FIELDS = ['title', 'description', 'timestamp', 'location']

@events_bp.route('/', methods=["GET"])
def get_events(club_id):
    """Get all events for a specific club"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    response = supabase.table('events').select('*').eq('club_id', club_id).order('timestamp', desc=False).execute()

    return jsonify(response.data or [])


@events_bp.route('/', methods=["POST"])
def create_event(club_id):
    """Create a new event"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    for field in EVENTS_REQUIRED_FIELDS:
        if field not in data or not data[field]:
            return jsonify({"error": f"Event {field} is required"}), 400

    # Create the event
    response = supabase.table('events').insert({**data, 'club_id': club_id}).execute()

    if not response.data:
        return jsonify({"error": "Failed to create event"}), 500

    return jsonify(response.data[0]), 201

@events_bp.route("/<int:event_id>", methods=["DELETE"])
def delete_event(club_id, event_id):
    """Delete an event by ID"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    response = supabase.table("events").delete().eq("id", event_id).eq("club_id", club_id).execute()
    if response.data:
        return jsonify(response.data)

    return jsonify({}), 200

@events_bp.route('/<int:event_id>', methods=["PUT"])
def update_event(club_id, event_id):
    """Update an existing event"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    # Only validate required fields if they are being updated
    for field in EVENTS_REQUIRED_FIELDS:
        if field in data and not data[field]:
            return jsonify({"error": f"Event {field} cannot be empty"}), 400

    # Update the event
    response = supabase.table('events').update({**data, 'club_id': club_id}).eq('id', event_id).eq('club_id', club_id).execute()

    if not response.data:
        return jsonify({"error": "Failed to update event"}), 500

    return jsonify(response.data[0]), 200
