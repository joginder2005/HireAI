from fastapi import APIRouter,HTTPException,Depends
from dependencies.auth import get_current_user

router=APIRouter()

@router.get("/profile")
def profile(user_id:str=Depends(get_current_user)):
    return{
         "message":"Protected profile accessed",
         "user_id":str(user_id["_id"])
    }
