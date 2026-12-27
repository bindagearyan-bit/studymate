from fastapi import APIRouter, Depends, HTTPException, status
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase
from app.schemas.domain import CollectionCreate, CollectionUpdate

router = APIRouter(prefix="/collections", tags=["Collections"])


@router.get("")
def list_collections(user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    res = (
        db.table("flashcard_sets")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .execute()
    )
    return res.data or []


@router.post("", status_code=status.HTTP_201_CREATED)
def create_collection(
    payload: CollectionCreate,
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    res = (
        db.table("flashcard_sets")
        .insert(
            {
                "user_id": user.id,
                "title": payload.title,
                "topic": payload.topic,
                "card_count": 0,
                "mastered_count": 0,
            }
        )
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=500, detail="Could not create collection.")
    return res.data[0]


@router.patch("/{collection_id}")
def update_collection(
    collection_id: str,
    payload: CollectionUpdate,
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    updates = {k: v for k, v in payload.model_dump(exclude_none=True).items() if k != "description"}
    if not updates:
        res = (
            db.table("flashcard_sets")
            .select("*")
            .eq("id", collection_id)
            .eq("user_id", user.id)
            .maybe_single()
            .execute()
        )
        if not res.data:
            raise HTTPException(status_code=404, detail="Collection not found.")
        return res.data

    res = (
        db.table("flashcard_sets")
        .update(updates)
        .eq("id", collection_id)
        .eq("user_id", user.id)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Collection not found.")
    return res.data[0]


@router.delete("/{collection_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_collection(collection_id: str, user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    db.table("flashcard_sets").delete().eq("id", collection_id).eq("user_id", user.id).execute()
    return None
