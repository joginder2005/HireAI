from pydantic import BaseModel,Field,EmailStr

class loginUser(BaseModel):
    email:EmailStr
    password:str
