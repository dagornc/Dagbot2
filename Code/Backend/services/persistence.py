"""Persistence Service for Database Operations.

This module provides the PersistenceService class which handles CRUD operations
for discussions and personas using SQLAlchemy.
"""

from sqlalchemy.orm import Session
from sqlalchemy import desc
import json
from datetime import datetime
from typing import Optional, Any
import models as schemas
import models_db as db_models

class PersistenceService:
    """Handles database persistence for the Arena application.

    Attributes:
        db (Session): SQLAlchemy database session.
    """
    def __init__(self, db: Session):
        self.db = db

    def _persona_to_db(self, persona: schemas.Persona, discussion_id: str = None, is_template: bool = False) -> db_models.PersonaRecord:
        config_json = persona.llm_config.json() if persona.llm_config else None
        return db_models.PersonaRecord(
            id=persona.id,
            name=persona.name,
            role=persona.role,
            description=persona.description,
            avatar_url=persona.avatar_url,
            llm_config_json=config_json,
            max_words=persona.max_words,
            is_template=is_template,
            discussion_id=discussion_id
        )

    def _db_to_persona(self, db_persona: db_models.PersonaRecord) -> schemas.Persona:
        llm_config = None
        if db_persona.llm_config_json:
            config_data = json.loads(db_persona.llm_config_json)
            llm_config = schemas.LLMConfig(**config_data)
        
        return schemas.Persona(
            id=db_persona.id,
            name=db_persona.name,
            role=db_persona.role,
            description=db_persona.description,
            avatar_url=db_persona.avatar_url,
            llm_config=llm_config,
            max_words=db_persona.max_words,
            is_orchestrator=False # DB records are participants
        )

    def save_discussion(self, discussion: schemas.Discussion) -> db_models.DiscussionArchive:
        # Create or update discussion
        db_disc = self.db.query(db_models.DiscussionArchive).filter(db_models.DiscussionArchive.id == discussion.id).first()
        
        if not db_disc:
            db_disc = db_models.DiscussionArchive(
                id=discussion.id,
                title=discussion.title,
                primer=discussion.primer,
                orchestration_mode=discussion.orchestration_mode,
            )
            self.db.add(db_disc)
            self.db.flush()
            
            # Save personas
            for p in discussion.personas:
                db_p = self._persona_to_db(p, discussion_id=discussion.id)
                self.db.add(db_p)
        else:
            db_disc.title = discussion.title
            db_disc.primer = discussion.primer
            db_disc.orchestration_mode = discussion.orchestration_mode
            db_disc.updated_at = datetime.utcnow()
            
        # Save new messages
        saved_msg_count = self.db.query(db_models.MessageRecord).filter(db_models.MessageRecord.discussion_id == discussion.id).count()
        new_messages = discussion.messages[saved_msg_count:]
        
        for msg in new_messages:
            db_msg = db_models.MessageRecord(
                discussion_id=discussion.id,
                persona_id=msg.persona_id,
                content=msg.content,
                role=msg.role,
                timestamp=msg.timestamp
            )
            self.db.add(db_msg)
            
        self.db.commit()
        self.db.refresh(db_disc)
        return db_disc

    def get_discussion(self, disc_id: str) -> Optional[schemas.Discussion]:
        db_disc = self.db.query(db_models.DiscussionArchive).filter(db_models.DiscussionArchive.id == disc_id).first()
        if not db_disc:
            return None
            
        personas = [self._db_to_persona(p) for p in db_disc.personas]
        messages = [
            schemas.ChatMessage(
                role=m.role,
                persona_id=m.persona_id,
                content=m.content,
                timestamp=m.timestamp
            ) for m in db_disc.messages
        ]
        
        return schemas.Discussion(
            id=db_disc.id,
            title=db_disc.title,
            primer=db_disc.primer,
            personas=personas,
            messages=messages,
            orchestration_mode=db_disc.orchestration_mode or "DIRECTED",
            created_at=db_disc.created_at,
            updated_at=db_disc.updated_at,
            is_active=db_disc.is_active
        )

    def delete_discussion(self, disc_id: str):
        db_disc = self.db.query(db_models.DiscussionArchive).filter(db_models.DiscussionArchive.id == disc_id).first()
        if db_disc:
            # Cascade delete is handled by relations if defined, 
            # but let's be explicit for messages/personas if needed.
            # SQLite default doesn't always cascade well without PRAGMA.
            self.db.query(db_models.MessageRecord).filter(db_models.MessageRecord.discussion_id == disc_id).delete()
            # Personas for this discussion (not templates)
            self.db.query(db_models.PersonaRecord).filter(db_models.PersonaRecord.discussion_id == disc_id).delete()
            self.db.delete(db_disc)
            self.db.commit()

    def list_discussions(self) -> list[dict]:
        discs = self.db.query(db_models.DiscussionArchive).order_by(desc(db_models.DiscussionArchive.updated_at)).all()
        return [
            {
                "id": d.id,
                "title": d.title,
                "created_at": d.created_at,
                "updated_at": d.updated_at,
                "is_active": d.is_active
            } for d in discs
        ]

    def list_persona_templates(self) -> list[schemas.Persona]:
        db_personas = self.db.query(db_models.PersonaRecord).filter(db_models.PersonaRecord.is_template == True).all()
        return [self._db_to_persona(p) for p in db_personas]

    def save_persona_template(self, persona: schemas.Persona) -> db_models.PersonaRecord:
        db_p = self._persona_to_db(persona, is_template=True)
        self.db.merge(db_p)
        self.db.commit()
        return db_p

    def delete_persona_template(self, persona_id: str) -> None:
        db_p = self.db.query(db_models.PersonaRecord).filter(db_models.PersonaRecord.id == persona_id, db_models.PersonaRecord.is_template == True).first()
        if db_p:
            self.db.delete(db_p)
            self.db.commit()

    def rename_discussion(self, disc_id: str, new_title: str) -> None:
        """Rename an existing discussion."""
        db_disc = self.db.query(db_models.DiscussionArchive).filter(
            db_models.DiscussionArchive.id == disc_id
        ).first()
        if db_disc:
            db_disc.title = new_title
            db_disc.updated_at = datetime.utcnow()
            self.db.commit()
