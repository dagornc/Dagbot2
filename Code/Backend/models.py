from pydantic import BaseModel, Field, EmailStr
from typing import Optional, Any, List, Dict
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: Optional[EmailStr] = None

class UserCreate(UserBase):
    password: str

class UserProfile(UserBase):
    id: str
    created_at: datetime = Field(default_factory=datetime.now)
    is_active: bool = True

class LLMConfig(BaseModel):
    provider: str = Field(..., description="Provider name (e.g., OpenRouter, OpenAI)")
    model_name: str = Field(..., description="Model ID")
    base_url: Optional[str] = Field(None, description="Custom base URL for local providers like Ollama/vLLM")
    temperature: float = 0.7
    top_p: float = 1.0
    max_tokens: Optional[int] = None

class Persona(BaseModel):
    id: str
    name: str
    role: str
    description: str
    avatar_url: Optional[str] = None
    llm_config: Optional[LLMConfig] = None
    max_words: Optional[int] = None
    is_orchestrator: bool = False

class ChatMessage(BaseModel):
    role: str # 'user', 'assistant', 'system'
    persona_id: Optional[str] = None
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)

class Discussion(BaseModel):
    id: str
    title: str
    primer: str
    personas: list[Persona]
    messages: list[ChatMessage] = []
    orchestration_mode: str = "DIRECTED"
    language: str = "fr"
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    is_active: bool = True


# ── Request / Response schemas ──────────────────────────────────────────

class StartDiscussionRequest(BaseModel):
    """POST /discussions/start"""
    title: str = "Sans titre"
    primer: str = ""
    personas: list[dict[str, Any]] = Field(default_factory=list)
    orchestration_mode: str = "DIRECTED"
    language: str = "fr"



class RenameRequest(BaseModel):
    """PATCH /discussions/{id}"""
    title: str = Field(..., min_length=1, description="New discussion title")


class StepRequest(BaseModel):
    """POST /discussions/{id}/step"""
    persona_id: Optional[str] = None
    use_orchestrator: bool = False


class InterveneRequest(BaseModel):
    """POST /discussions/{id}/intervene"""
    content: str = Field(..., min_length=1, description="Human message content")


class StatusResponse(BaseModel):
    """Generic success response"""
    status: str = "success"
    id: Optional[str] = None
    title: Optional[str] = None

class StatsResponse(BaseModel):
    total_debates: int
    total_messages: int
    active_personas: int

class ModelDefinition(BaseModel):
    id: str
    name: Optional[str] = None
    provider: str
    context_length: int = 8192
    is_free: bool = False

class DiscussionSummary(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    is_active: bool
