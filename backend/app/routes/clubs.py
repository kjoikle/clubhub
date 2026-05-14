from app.utils.supabase_client import get_supabase_client

from flask import Blueprint, jsonify, request
from datetime import datetime
from app.utils.auth_helpers import require_auth_and_membership
import secrets
import string

from app.utils.year_helpers import year_string_to_bounds

clubs_bp = Blueprint('clubs', __name__, url_prefix='/api/clubs')

JOIN_CODE_LENGTH = 8

def generate_join_code(length=JOIN_CODE_LENGTH):
    """Generate a random alphanumeric join code"""
    characters = string.ascii_uppercase + string.digits
    return ''.join(secrets.choice(characters) for _ in range(length))
  
@clubs_bp.route('/', methods=["GET"])
def get_clubs():
    supabase = get_supabase_client()
    response = supabase.table('clubs').select('*').execute()

    if response.data:
        return jsonify(response.data)
    else:
        return jsonify({"error": "No clubs found"}), 404


@clubs_bp.route('/', methods=["POST"])
def create_club():
    """Create a new club"""
    supabase = get_supabase_client()

    user_id = require_auth_and_membership()

    data = request.get_json()
    name = data.get('name', '').strip()
    description = data.get('description', '').strip()

    if not name:
        return jsonify({"error": "Club name is required"}), 400

    # Create the club
    club_data = {'name': name}
    if description:
        club_data['description'] = description

    club_response = supabase.table('clubs').insert(club_data).execute()

    if not club_response.data:
        return jsonify({"error": "Failed to create club"}), 500

    club = club_response.data[0]
    club_id = club['id']

    # Add the creator as a member
    membership_response = supabase.table('club_membership').insert({
        'user_id': user_id,
        'club_id': club_id
    }).execute()

    if not membership_response.data:
        return jsonify({"error": "Club created but failed to add you as a member"}), 500

    return jsonify(club), 201
    
# Get a specific club by ID
@clubs_bp.route("/<int:club_id>", methods=["GET"])
def get_club(club_id):
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()    

    response = supabase.table("clubs").select("*").eq("id", club_id).maybe_single().execute()
    if response and response.data:
        return jsonify(response.data)
    return jsonify({"error": "Club not found"}), 404

# Update club info
@clubs_bp.route("/<int:club_id>", methods=["PATCH"])
def update_club(club_id):
    """Update club information like name"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    data = request.get_json()
    update_fields = {}

    if 'name' in data:
        name = data.get('name', '').strip()
        if not name:
            return jsonify({"error": "Club name cannot be empty"}), 400
        update_fields['name'] = name

    if 'description' in data:
        description = data.get('description', '').strip()
        update_fields['description'] = description

    if not update_fields:
        return jsonify({"error": "No valid fields to update"}), 400

    response = supabase.table('clubs').update(update_fields).eq('id', club_id).execute()
    if response.data:
        return jsonify(response.data[0]), 200

    return jsonify({"error": "Failed to update club"}), 500

      
@clubs_bp.route('/<int:club_id>/generate-code', methods=["POST"])
def generate_club_join_code(club_id):
    """Generate a unique join code for a club"""
    require_auth_and_membership()
    supabase = get_supabase_client()

    # Check if club exists
    club_response = supabase.table('clubs').select('*').eq('id', club_id).execute()
    if not club_response.data:
        return jsonify({"error": "Club not found"}), 404

    # Generate a unique join code
    max_attempts = 10
    for _ in range(max_attempts):
        join_code = generate_join_code()
        
        # Check if this code already exists
        existing = supabase.table('clubs').select('id').eq('join_code', join_code).execute()
        if not existing.data:
            break
    else:
        return jsonify({"error": "Failed to generate unique code"}), 500

    # Update the club with the join code
    update_response = supabase.table('clubs').update({
        'join_code': join_code
    }).eq('id', club_id).execute()

    if update_response.data:
        return jsonify({"join_code": join_code}), 200
    else:
        return jsonify({"error": "Failed to update club"}), 500

@clubs_bp.route('/join', methods=["POST"])
def join_club_with_code():
    """Join a club using a join code"""
    user_id = require_auth_and_membership()
    supabase = get_supabase_client()

    data = request.get_json()
    join_code = data.get('join_code', '').strip().upper()

    if not join_code:
        return jsonify({"error": "Join code is required"}), 400

    # Find the club with this join code
    club_response = supabase.table('clubs').select('*').eq('join_code', join_code).execute()
    
    if not club_response.data:
        return jsonify({"error": "Invalid join code"}), 404

    club = club_response.data[0]
    club_id = club['id']

    # Check if user is already a member
    membership_check = supabase.table('club_membership').select('*').eq('user_id', user_id).eq('club_id', club_id).execute()
    
    if membership_check.data:
        return jsonify({"error": "Already a member of this club", "club": club}), 400

    # Add user to the club
    membership_response = supabase.table('club_membership').insert({
        'user_id': user_id,
        'club_id': club_id
    }).execute()

    if membership_response.data:
        return jsonify({"message": "Successfully joined club", "club": club}), 200
    else:
        return jsonify({"error": "Failed to join club"}), 500
  
# Get all years for a club
@clubs_bp.route("/<int:club_id>/year", methods=["GET"])
def get_club_years(club_id):
    require_auth_and_membership(club_id)

    supabase = get_supabase_client()

    response = (
        supabase.table("club_years")
        .select("*")
        .eq("club_id", club_id)
        .order("year", desc=True)
        .execute()
    )
    if response:
        return jsonify(response.data)
    return jsonify({}), 200

# Get a specific year record for a club or current
@clubs_bp.route("/<int:club_id>/year/<string:year>", methods=["GET"])
def get_club_year(club_id, year):
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    club_id = int(club_id)
    year = year.strip()

    # Handle "current" as a special case - convert to actual year string
    if year == "current":
        current_year = datetime.now().year
        next_year = current_year + 1
        year = f"{current_year}-{next_year}"

    response = (
        supabase.table("club_years")
        .select("*")
        .eq("club_id", club_id)
        .eq("year", year)
        .limit(1)
        .execute()
    )

    # If no records found, return empty object
    if not response.data or len(response.data) == 0:
        return jsonify({}), 200

    # Return the first (and only) record
    return jsonify(response.data[0]), 200

# Update or create a specific year record for a club (upsert)
@clubs_bp.route("/<int:club_id>/year/<string:year>", methods=["PUT"])
def upsert_club_year(club_id, year):
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    club_id = int(club_id)
    year = year.strip()

    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    # Upsert the year data (insert if doesn't exist, update if it does)
    # Use on_conflict to specify which columns to check for uniqueness
    upsert_data = {**data, 'club_id': club_id, 'year': year}
    response = supabase.table('club_years').upsert(
        upsert_data,
        on_conflict='club_id,year'
    ).execute()

    if not response.data:
        return jsonify({"error": "Failed to update club year data"}), 500
    return jsonify(response.data[0]), 200

# Get club dashboard summary stats
@clubs_bp.route("/<int:club_id>/dashboard", methods=["GET"])
def get_club_dashboard(club_id):
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()
    
    # Expect a query parameter `year` in the form "YYYY-YYYY" (e.g. "2024-2025").
    # If not provided, default to 'current'. If the helper raises ValueError
    # (invalid format), return a 400 to the client with the validation message.
    year_param = request.args.get('year')
    if not year_param:
        year_param = 'current'

    try:
        start_iso, end_iso = year_string_to_bounds(year_param.strip())
    except ValueError as e:
        # Validation error from helper -> respond with 400 Bad Request
        return jsonify({"error": str(e)}), 400

    # Query events for this club within the timestamp bounds
    events_resp = (
        supabase.table('events')
        .select('attendance' ,'budget','engagement')
        .eq('club_id', int(club_id))
        .gte('timestamp', start_iso)
        .lte('timestamp', end_iso)
        .execute()
    )

    events = events_resp.data or []

    total_budget = 0.0
    total_engagement = 0.0
    total_attendance = 0.0
    count = 0

    for ev in events:
        # defensive defaults for missing fields
        try:
            attendance = float(ev.get('attendance', 0) or 0)
        except Exception:
            attendance = 0.0
        try:
            budget = float(ev.get('budget', 0) or 0)
        except Exception:
            budget = 0.0
        try:
            engagement = float(ev.get('engagement', 0) or 0)
        except Exception:
            engagement = 0.0

        total_attendance += attendance
        total_budget += budget
        total_engagement += engagement
        count += 1

    avg_attendance = (total_attendance / count) if count else 0
    avg_engagement = (total_engagement / count) if count else 0

    result = {
        'event_count': count,
        'avg_attendance': avg_attendance,
        'avg_engagement': avg_engagement,
        'total_budget': total_budget,
    }

    return jsonify(result), 200
