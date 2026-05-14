import os
from supabase import ClientOptions, create_client, Client
from dotenv import load_dotenv
from flask import g, request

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

load_dotenv()

SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY")

# global anon supabase client
anon_supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


def get_supabase_client() -> Client:
    """
    Returns a Supabase client for the current Flask request, attaching the user's JWT if available.

    - If a Bearer token is present in the Authorization header, returns a Supabase client with the token set in the Authorization header (enabling RLS for the user).
    - If no token is present, returns a global anonymous Supabase client.
    - Uses Flask's `g` object to cache the client for the duration of the request.

    Returns:
        supabase.Client: A Supabase client instance configured for the current request.
    """
    if 'supabase' not in g:
        bearer_token = get_bearer_token()
        if not bearer_token:
            return anon_supabase
        
        custom_headers = {
            "Authorization": f"Bearer {bearer_token}"
        }
        options = ClientOptions().replace(headers=custom_headers)
        
        g.supabase = create_client(
            SUPABASE_URL, 
            SUPABASE_KEY, 
            options=options
        )

    return g.supabase