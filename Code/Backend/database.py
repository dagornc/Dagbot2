"""Database configuration and session management.

This module sets up the SQLAlchemy engine, session factory, and base class
for the DagBot2 Arena application.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from pathlib import Path

# Database path
BASE_DIR = Path(__file__).parent.parent.parent
DB_URL = f"sqlite:///{BASE_DIR}/Config/dagbot2.db"

engine = create_engine(
    DB_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    """Dependency for providing a database session.

    Yields:
        Session: A SQLAlchemy database session.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
