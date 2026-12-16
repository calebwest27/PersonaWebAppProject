
import os
from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, Field
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError
from bson import ObjectId

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
JWT_SECRET = os.getenv("JWT_SECRET")

if not MONGODB_URI or not JWT_SECRET:
    raise RuntimeError("MONGODB_URI and JWT_SECRET must be set in .env")

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
db = client["persona_db"]

users = db["users"]
personas = db["personas"]

app = FastAPI(
    title="Persona API",
    description="The backend powering Persona",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://personawebappproject-frontend.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

password_hasher = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


@app.on_event("startup")
def create_indexes():
    users.create_index("username", unique=True)
    users.create_index("email", unique=True)
    personas.create_index("username", unique=True)


class SignupRequest(BaseModel):
    name: str
    username: str = Field(min_length=3, max_length=30, pattern=r"^[a-zA-Z0-9_]+$")
    email: str
    password: str = Field(min_length=8)


class LoginRequest(BaseModel):
    email: str
    password: str


class PersonaUpdate(BaseModel):
    content: dict


def create_token(user_id):
    expiration = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    return jwt.encode(
        {"sub": str(user_id), "exp": expiration},
        JWT_SECRET,
        algorithm=ALGORITHM
    )


def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")

        user = users.find_one({"_id": ObjectId(user_id)})

        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        return user

    except (JWTError, Exception):
        raise HTTPException(status_code=401, detail="Invalid or expired token")


@app.get("/")
def home():
    return {"message": "Welcome to Persona!", "status": "running"}


@app.get("/health")
def health_check():
    try:
        client.admin.command("ping")
        return {"status": "healthy", "database": "connected"}
    except Exception:
        raise HTTPException(status_code=503, detail="Database disconnected")


@app.post("/auth/signup")
def signup(data: SignupRequest):
    username = data.username.lower()
    email = data.email.lower()

    user = {
        "name": data.name,
        "username": username,
        "email": email,
        "password": password_hasher.hash(data.password),
        "created_at": datetime.now(timezone.utc)
    }

    try:
        result = users.insert_one(user)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="That username or email is already registered"
        )

    personas.insert_one({
        "user_id": result.inserted_id,
        "username": username,
        "content": {}
    })

    return {
        "message": "Account created successfully",
        "access_token": create_token(result.inserted_id),
        "token_type": "bearer",
        "username": username
    }


@app.post("/auth/login")
def login(data: LoginRequest):
    user = users.find_one({"email": data.email.lower()})

    if not user or not password_hasher.verify(
        data.password, user["password"]
    ):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    return {
        "access_token": create_token(user["_id"]),
        "token_type": "bearer",
        "username": user["username"]
    }


@app.get("/auth/me")
def get_me(user=Depends(get_current_user)):
    return {
        "name": user["name"],
        "username": user["username"],
        "email": user["email"]
    }


@app.put("/persona")
def save_persona(data: PersonaUpdate, user=Depends(get_current_user)):
    personas.update_one(
        {"user_id": user["_id"]},
        {
            "$set": {
                "username": user["username"],
                "content": data.content,
                "updated_at": datetime.now(timezone.utc)
            }
        },
        upsert=True
    )

    return {"message": "Persona saved successfully"}


@app.get("/persona/{username}")
def get_public_persona(username: str):
    username = username.lower()

    user = users.find_one(
        {"username": username},
        {"password": 0, "email": 0}
    )

    if not user:
        raise HTTPException(status_code=404, detail="Persona not found")

    persona = personas.find_one({"username": username})

    return {
        "name": user["name"],
        "username": user["username"],
        "content": persona["content"] if persona else {}
    }
