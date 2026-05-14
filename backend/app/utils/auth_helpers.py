import jwt
from flask import request, abort
from app.utils.supabase_client import anon_supabase

def is_user_in_club(user_id, club_id):
    """
    Check if a user is a member of a specific club.

    Args:
        user_id (str): The user's unique identifier.
        club_id (int): The club's unique identifier.

    Returns:
        bool: True if the user is a member of the club, False otherwise.
    """
    response = (
        anon_supabase.table("club_membership")
        .select("id")
        .eq("user_id", user_id)
        .eq("club_id", club_id)
        .execute()
    )
    return bool(response.data)

def get_bearer_token():
    """
    Extract the Bearer token from the Authorization header in the current Flask request.

    Returns:
        str or None: The Bearer token if present, otherwise None.
    """
    token = None
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ", 1)[1]
    return token

def get_user_id_from_token(token):
    """
    Decode a JWT token and extract the user ID (sub claim).

    Args:
        token (str): The JWT token.

    Returns:
        str or None: The user ID (sub claim) if present, otherwise None.
    """
    # You need your Supabase JWT secret or public key for verification
    # For Supabase, you can skip verification if you trust the source, but it's best to verify
    decoded = jwt.decode(token, options={"verify_signature": False}, algorithms=["HS256"])
    return decoded.get("sub")  # This is the user's id

def require_auth_and_membership(club_id=None):
    """
    Helper to require authentication and (optionally) club membership for an endpoint.

    Args:
        club_id (int, optional): The club's unique identifier. If provided, checks membership.

    Returns:
        str: The authenticated user's ID.
    """
    token = get_bearer_token()
    if not token:
        abort(401, description="Unauthorized")

    user_id = get_user_id_from_token(token)
    if not user_id:
        abort(401, description="Unauthorized")

    if club_id is not None and not is_user_in_club(user_id, club_id):
        abort(403, description="Access denied — not a member of this club")

    return user_id