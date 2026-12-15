from fastapi import Depends,HTTPException
from bson import ObjectId
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from utils.token import verify_access_token
from database import users_collection

bearer_scheme=HTTPBearer()
def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    token=credentials.credentials   ## jwt token
    payload=verify_access_token(token)

    if not payload:
        raise HTTPException(status_code=401,
                            detail="Invalid or expired token",
                            headers={"WWW-Authenticate": "Bearer"}
                            )
    user_id=payload.get("sub")

    if not user_id or not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=401,
                             detail="Invalid user ID",
                             headers={"WWW-Authenticate": "Bearer"}
            )

    user=users_collection.find_one({"_id":ObjectId(user_id)})

    if not user:
        raise HTTPException(status_code=401,detail="User not found",headers={"WWW-Authenticate": "Bearer"})
    return user
