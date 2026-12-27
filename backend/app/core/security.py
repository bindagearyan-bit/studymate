from dataclasses import dataclass
from functools import lru_cache
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import httpx
import jwt
from jwt import PyJWKClient
from app.core.config import get_settings

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass
class AuthenticatedUser:
    id: str
    email: str | None
    access_token: str


@lru_cache(maxsize=2)
def _get_jwk_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url, cache_keys=True)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> AuthenticatedUser:
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token.",
        )

    token = credentials.credentials
    settings = get_settings()

    # 1. Asymmetric JWT verification via Supabase JWKS (ES256 / RS256)
    if settings.SUPABASE_URL:
        try:
            header = jwt.get_unverified_header(token)
            alg = header.get("alg", "")
            if alg in {"ES256", "RS256"}:
                jwks_url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"
                jwk_client = _get_jwk_client(jwks_url)
                signing_key = jwk_client.get_signing_key_from_jwt(token)
                payload = jwt.decode(
                    token,
                    signing_key.key,
                    algorithms=[alg],
                    audience="authenticated",
                    leeway=10,
                )
                user_id = payload.get("sub")
                if not user_id:
                    raise HTTPException(status_code=401, detail="Invalid token subject.")
                return AuthenticatedUser(
                    id=user_id,
                    email=payload.get("email"),
                    access_token=token,
                )
        except jwt.ExpiredSignatureError as exc:
            raise HTTPException(status_code=401, detail="Session expired. Please sign in again.") from exc
        except HTTPException:
            raise
        except jwt.PyJWTError:
            pass

    # 2. Legacy HS256 JWT secret verification (if configured)
    if settings.SUPABASE_JWT_SECRET:
        try:
            payload = jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                audience="authenticated",
                leeway=10,
            )
            user_id = payload.get("sub")
            if not user_id:
                raise HTTPException(status_code=401, detail="Invalid token subject.")
            return AuthenticatedUser(
                id=user_id,
                email=payload.get("email"),
                access_token=token,
            )
        except jwt.ExpiredSignatureError as exc:
            raise HTTPException(status_code=401, detail="Session expired. Please sign in again.") from exc
        except jwt.PyJWTError as exc:
            raise HTTPException(status_code=401, detail="Invalid authentication token.") from exc

    # 3. Fallback: verify token via Supabase Auth REST (/auth/v1/user)
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is not configured.",
        )
    try:
        resp = httpx.get(
            f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/user",
            headers={
                "apikey": settings.SUPABASE_ANON_KEY,
                "Authorization": f"Bearer {token}",
            },
            timeout=10.0,
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid authentication token.")
        data = resp.json()
        user_id = data.get("id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid authentication token.")
        return AuthenticatedUser(
            id=str(user_id),
            email=data.get("email"),
            access_token=token,
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Authentication verification failed.") from exc
