from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class DiscussionArchive(Base):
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
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    discussion_id = Column(String, ForeignKey("discussions.id"))
    persona_id = Column(String, ForeignKey("personas.id"), nullable=True)
    content = Column(Text)
    role = Column(String) # assistant, user, system, orchestrator
    timestamp = Column(DateTime, default=datetime.utcnow)

    discussion = relationship("DiscussionArchive", back_populates="messages")
    persona = relationship("PersonaRecord", back_populates="messages")
