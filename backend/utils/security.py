from pwdlib import PasswordHash

password_hash=PasswordHash.recommended()

def hash_password(password:str):
    return password_hash.hash(password)

def verify_hash_password(plainpassword:str,hashed_password:str):
    return password_hash.verify(plainpassword,hashed_password)
