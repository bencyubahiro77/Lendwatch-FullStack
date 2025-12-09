from fastapi import Request, HTTPException, status
from jose import JWTError
from app.core.security import decode_Access_token
from app.db.models.user import User


def auth_middleware(required_role: str = None, allow_self: bool = False):
    async def verify_token(request: Request):
        auth_header = request.headers.get("Authorization")

        # first check if the Authorization header is present and starts with "Bearer "
        if not auth_header or not auth_header.startswith("Bearer "):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Missing or invalid Authorization header.",
            )

        token = auth_header.split(" ")[1]

        try:
            token_data = decode_Access_token(token)
            user_id = str(token_data.get("user_id"))

            if not user_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid token payload.",
                )

            # Fetch user from DB to check role
            user = await User.get_or_none(id=user_id)
            if not user:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found."
                )

            user_role = user.role

            normalized_user = {
                "user_id": user_id,
                "role": user_role,
            }

            # Role + self check
            if required_role:
                path_params = request.path_params
                target_user_id = path_params.get("user_id")

                target_user_id = str(target_user_id) if target_user_id else None

                is_admin = user_role == required_role
                is_self = allow_self and (target_user_id == user_id)

                if not (is_admin or is_self):
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="You don't have permission for this action.",
                    )

            request.state.user = normalized_user
            return normalized_user

        except JWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired access token.",
            )

    return verify_token
