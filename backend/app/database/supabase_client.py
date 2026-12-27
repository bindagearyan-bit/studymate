from postgrest import SyncPostgrestClient
from supabase import Client, create_client
from app.core.config import get_settings


def get_supabase_anon() -> Client | None:
    settings = get_settings()
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        return None
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)


def get_user_supabase(access_token: str) -> SyncPostgrestClient:
    """Create a PostgREST client scoped to the authenticated user's JWT so RLS applies."""
    settings = get_settings()
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise RuntimeError("Supabase URL and ANON_KEY must be configured.")
    return SyncPostgrestClient(
        f"{settings.SUPABASE_URL.rstrip('/')}/rest/v1",
        headers={
            "apikey": settings.SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {access_token}",
        },
    )
