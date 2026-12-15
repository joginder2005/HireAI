import jwt
import os
from dotenv import load_dotenv
from datetime import datetime,timezone,timedelta
load_dotenv()

SECRET_KEY=os.getenv("SECRET_KEY")
ALGORITHM="HS256"
def create_access_token(user_id:str):
    payload={
        "sub":user_id,
        "exp":datetime.now(timezone.utc)+timedelta(minutes=30)
    }
    token=jwt.encode(payload,SECRET_KEY,algorithm=ALGORITHM)
    return token

def verify_access_token(token:str):
    try:
        payload=jwt.decode(token,SECRET_KEY,algorithms=[ALGORITHM])
        return payload
    except jwt.InvalidTokenError:
        return None
