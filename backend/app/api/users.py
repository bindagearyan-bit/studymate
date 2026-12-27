from fastapi import APIRouter, Depends, HTTPException
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase
from app.schemas.domain import UserProfileOut, UserProfileUpdate

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserProfileOut)
def get_me(user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    res = db.table("profiles").select("*").eq("id", user.id).maybe_single().execute()
    if res.data:
        return res.data

    # Ensure profile exists if trigger hasn't fired
    default_name = (user.email.split("@")[0] if user.email else "Student")
    inserted = (
        db.table("profiles")
        .upsert({"id": user.id, "email": user.email, "full_name": default_name})
        .execute()
    )
    if not inserted.data:
        raise HTTPException(status_code=500, detail="Could not initialize user profile.")
    return inserted.data[0]


@router.patch("/me", response_model=UserProfileOut)
def update_me(
    payload: UserProfileUpdate,
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    updates = payload.model_dump(exclude_none=True)
    if not updates:
        return get_me(user)
    res = db.table("profiles").update(updates).eq("id", user.id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Profile not found.")
    return res.data[0]
