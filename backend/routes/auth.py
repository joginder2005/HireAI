from fastapi import APIRouter,HTTPException
from database import users_collection
from utils.security import hash_password,verify_hash_password
from schemas.user import UserRegister
from pymongo.errors import DuplicateKeyError
from schemas.login import loginUser
from utils.token import create_access_token
router=APIRouter()


@router.post("/register")
def user_registeration(details:UserRegister):
    data=details.model_dump()
    existing_user=users_collection.find_one({
        "email":data["email"]
    })
    password=data["password"]
    hashed_password=hash_password(password)
    data["password"]=hashed_password
    try:
        result=users_collection.insert_one(data)
    except DuplicateKeyError:
         raise HTTPException(status_code=409,detail="Email already registered")
    return {
        "message":"User registered successfully",
        "user_id":str(result.inserted_id)
    }


#login
# login
@router.post("/login")
def Loginuser(data: loginUser):
    user = users_collection.find_one({"email": data.email})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    verified = verify_hash_password(data.password, user["password"])

    if not verified:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(str(user["_id"]))
    return {
        "message": "Login Successfully",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "username": user["username"],
            "email": user["email"],
            "role": user["role"],
        },
    }