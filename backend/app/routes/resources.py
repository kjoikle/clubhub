from app.utils.supabase_client import get_supabase_client

from flask import Blueprint, jsonify, request
from app.utils.auth_helpers import require_auth_and_membership

resources_bp = Blueprint('resources', __name__, url_prefix='/api/clubs/<int:club_id>/resources')

ALUMNI_REQUIRED_FIELDS = ['name']

@resources_bp.route('/alumni', methods=["GET"])
def get_alums(club_id):
    """Get all alumni for a specific club"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    response = supabase.table('alumni').select('*').eq('club_id', club_id).order('graduation_year', desc=True).execute()

    return jsonify(response.data or [])


@resources_bp.route('/alumni', methods=["POST"])
def create_alum(club_id):
    """Create a new alum"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    for field in ALUMNI_REQUIRED_FIELDS:
        if field not in data or not data[field]:
            return jsonify({"error": f"Alum {field} is required"}), 400

    # Create the alum
    response = supabase.table('alumni').insert({**data, 'club_id': club_id}).execute()

    if not response.data:
        return jsonify({"error": "Failed to create alum"}), 500

    return jsonify(response.data[0]), 201
    
@resources_bp.route("/alumni/<string:alum_id>", methods=["DELETE"])
def delete_alum(club_id, alum_id):
    """Delete an alum by ID"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()    

    response = supabase.table("alumni").delete().eq("id", alum_id).execute()
    if response.data:
        return jsonify(response.data)
    
    return jsonify({}), 200

@resources_bp.route('/alumni/<string:alum_id>', methods=["PUT"])
def update_alum(club_id, alum_id):
    """Update an existing alum"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    for field in ALUMNI_REQUIRED_FIELDS:
        if field not in data or not data[field]:
            return jsonify({"error": f"Alum {field} is required"}), 400

    # update the alum
    response = supabase.table('alumni').update({**data, 'club_id': club_id}).eq('id', alum_id).execute()

    if not response.data:
        return jsonify({"error": "Failed to update alum"}), 500

    return jsonify(response.data[0]), 200

ACCOUNTS_REQUIRED_FIELDS = ['platform']

@resources_bp.route('/accounts', methods=["GET"])
def get_accounts(club_id):
    """Get all accounts for a specific club"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    response = supabase.table('accounts').select('*').eq('club_id', club_id).execute()

    return jsonify(response.data or [])


@resources_bp.route('/accounts', methods=["POST"])
def create_account(club_id):
    """Create a new account"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    for field in ACCOUNTS_REQUIRED_FIELDS:
        if field not in data or not data[field]:
            return jsonify({"error": f"account {field} is required"}), 400

    # Create the account
    response = supabase.table('accounts').insert({**data, 'club_id': club_id}).execute()

    if not response.data:
        return jsonify({"error": "Failed to create account"}), 500

    return jsonify(response.data[0]), 201
    
@resources_bp.route("/accounts/<string:account_id>", methods=["DELETE"])
def delete_account(club_id, account_id):
    """Delete an account by ID"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()    

    response = supabase.table("accounts").delete().eq("id", account_id).execute()
    if response.data:
        return jsonify(response.data)
    
    return jsonify({}), 200

@resources_bp.route('/accounts/<string:account_id>', methods=["PUT"])
def update_account(club_id, account_id):
    """Update an existing account"""
    require_auth_and_membership(club_id)
    supabase = get_supabase_client()

    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    for field in ACCOUNTS_REQUIRED_FIELDS:
        if field not in data or not data[field]:
            return jsonify({"error": f"account {field} is required"}), 400

    # update the account
    response = supabase.table('accounts').update({**data, 'club_id': club_id}).eq('id', account_id).execute()

    if not response.data:
        return jsonify({"error": "Failed to update account"}), 500

    return jsonify(response.data[0]), 200

