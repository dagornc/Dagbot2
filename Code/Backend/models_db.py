"""SQLAlchemy database models for DagBot2 Arena.

This module defines the database schema for discussions, personas, and messages.
"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime
import uuid

def generate_uuid():
    """Generate a unique string UUID.

    Returns:
        str: A randomly generated UUID.
    """
    return str(uuid.uuid4())

class DiscussionArchive(Base):
    """Database record for a discussion session.

    Attributes:
        id (str): Unique identifier for the discussion.
        title (str): Title of the debate.
        primer (str): The initial prompt or topic of the debate.
        created_at (datetime): Timestamp when created.
        updated_at (datetime): Timestamp when last updated.
        orchestration_mode (str): Mode of orchestration (e.g., DIRECTED, ROUND_ROBIN).
        is_active (bool): Whether the discussion is currently active.
    """
    __tablename__ = "discussions"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, index=True)
    primer = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    orchestration_mode = Column(String, default="DIRECTED")
    is_active = Column(Boolean, default=True)

    personas = relationship("PersonaRecord", back_populates="discussion")
    messages = relationship("MessageRecord", back_populates="discussion")

class PersonaRecord(Base):
    """Database record for a participant persona.

    Attributes:
        id (str): Unique identifier for the persona.
        name (str): Display name of the persona.
        role (str): Role or title of the persona.
        description (str): Detailed backstory or personality.
        avatar_url (str): URL to the persona's avatar image.
        llm_config_json (str): Serialized JSON containing LLM configuration.
        max_words (int): Maximum number of words per intervention.
        is_template (bool): Whether this is a reusable template.
        discussion_id (str): ID of the discussion this persona belongs to.
    """
    __tablename__ = "personas"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String)
    role = Column(String)
    description = Column(Text)
    avatar_url = Column(String, nullable=True)
    llm_config_json = Column(Text, nullable=True) # Serialized JSON
    max_words = Column(Integer, nullable=True)
    is_template = Column(Boolean, default=False)
    discussion_id = Column(String, ForeignKey("discussions.id"), nullable=True)

    discussion = relationship("DiscussionArchive", back_populates="personas")
    messages = relationship("MessageRecord", back_populates="persona")

class MessageRecord(Base):
    """Database record for a message in a discussion.

    Attributes:
        id (int): Incremental ID.
        discussion_id (str): ID of the discussion context.
        persona_id (str): ID of the persona who sent the message (null if orchestrator/system).
        content (str): The text content of the message.
        role (str): Role of the sender (assistant, user, system, orchestrator).
        timestamp (datetime): When the message was recorded.
    """
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    discussion_id = Column(String, ForeignKey("discussions.id"))
    persona_id = Column(String, ForeignKey("personas.id"), nullable=True)
    content = Column(Text)
    role = Column(String) # assistant, user, system, orchestrator
    timestamp = Column(DateTime, default=datetime.utcnow)

    discussion = relationship("DiscussionArchive", back_populates="messages")
    persona = relationship("PersonaRecord", back_populates="messages")
