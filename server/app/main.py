# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routers import users, transactions
import logging

app = FastAPI(
    title="WhaleWatch API",
    description="Crypto Intelligence Platform with Risk Analysis",
    version="1.0.0"
)

# CORS 
origins = [
    "http://localhost",
    "http://localhost:5173", 
    "http://localhost:3000", 
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

app.include_router(users.router)
app.include_router(transactions.router)

@app.get("/")
def health_check():
    return {"status": "WhaleWatch System Operational"}

logging.basicConfig(
    filename='whalewatch.log',
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)