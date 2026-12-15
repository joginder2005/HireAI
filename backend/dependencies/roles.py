from fastapi import HTTPException,Depends
from dependencies.auth import get_current_user

def roles_required(required_role:list[str]):
    def role_checker(user=Depends(get_current_user)):
        if user["role"] not in required_role:
            raise HTTPException(status_code=403,detail="Permission denied")
        return user
    return role_checker
