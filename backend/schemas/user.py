from pydantic import BaseModel,EmailStr,Field

class UserRegister(BaseModel):
    username:str=Field(min_length=4,max_length=30)
    email:EmailStr
    password:str=Field(min_length=6)
    role:str="candidate"
