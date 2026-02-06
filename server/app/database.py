from sqlmodel import SQLModel, create_engine, Session
from dotenv import load_dotenv
import os

load_dotenv()

db_pass = os.getenv('DATABASE_PASSWORD','PASSWORD')
DATABASE_URL = f"postgresql://postgres:{db_pass}@localhost:5432/whalewatch_db"

engine = create_engine(DATABASE_URL, echo=True)

def init_db():
    """Creates the tables based on the SQLModel metadata."""
    SQLModel.metadata.create_all(engine)

def get_session():
    """Dependency: Yields a DB session per request."""
    with Session(engine) as session:
        yield session