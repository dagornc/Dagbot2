"""Main entry point for the DagBot2 Arena Backend.

This module sets up the FastAPI application, mounts static routes, and defines
all API endpoints for discussions, personas, templates, and model discovery.
"""

import json
import os
import uuid
import yaml
import time
import logging
import httpx
from pathlib import Path
from typing import Any, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import shutil
from models import (
    Discussion, Persona, ChatMessage, LLMConfig,
    StartDiscussionRequest, RenameRequest, StepRequest,
    InterveneRequest, StatusResponse,
)
from services.llm_pool import llm_pool
from services.debate.orchestrator import ArenaOrchestrator
from services.export import ExportService
from services.persistence import PersistenceService
from services.cache import TTLCache
from models_db import Base
from database import engine, SessionLocal
import tempfile

# ── Structured Logging ───────────────────────────────────────────────────

LOG_DIR = Path(__file__).parent.parent.parent / "Log"
LOG_DIR.mkdir(exist_ok=True)

logger = logging.getLogger("arena")
logger.setLevel(logging.INFO)

# File handler (JSON structured)
_fh = logging.FileHandler(LOG_DIR / "backend_app.log", encoding="utf-8")
_fh.setFormatter(logging.Formatter(
    '{"ts": "%(asctime)s", "level": "%(levelname)s", "module": "%(module)s", "msg": "%(message)s"}'
))
logger.addHandler(_fh)

# Console handler (readable)
_ch = logging.StreamHandler()
_ch.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(message)s", datefmt="%H:%M:%S"))
logger.addHandler(_ch)

# Load environment variables
load_dotenv()

# Initialize Database
Base.metadata.create_all(bind=engine)

# Load configuration
BASE_DIR = Path(__file__).parent.parent.parent
CONFIG_PATH = BASE_DIR / "Config" / "global.yaml"
PERSONAS_PATH = BASE_DIR / "Config" / "personas.json"

with open(CONFIG_PATH, "r") as f:
    config = yaml.safe_load(f)

PREFIX = config["backend"]["api_prefix"]

# In-memory session tracking with TTL eviction (max 50, 1h TTL)
active_discussions: TTLCache[Discussion] = TTLCache(max_size=50, ttl_seconds=3600)

# Cache for OpenRouter models
MODELS_CACHE: dict[str, Any] = {"data": [], "last_updated": 0.0}
CACHE_TTL = 3600  # 1 hour

app = FastAPI(
    title=config["project"]["name"],
    version=config["project"]["version"],
    description=config["project"]["description"],
)

# Create uploads directory for avatars
UPLOADS_DIR = BASE_DIR / "Code" / "Backend" / "uploads" / "avatars"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/avatars", StaticFiles(directory=str(UPLOADS_DIR)), name="avatars")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Helpers ──────────────────────────────────────────────────────────────


def _load_discussion(disc_id: str) -> Discussion:
    """Load discussion from cache or DB. Raises 404 if not found."""
    cached = active_discussions.get(disc_id)
    if cached is not None:
        return cached
    with SessionLocal() as db:
        persistence = PersistenceService(db)
        discussion = persistence.get_discussion(disc_id)
        if not discussion:
            raise HTTPException(status_code=404, detail="Discussion not found")
        active_discussions.set(disc_id, discussion)
        logger.info("discussion_loaded id=%s from=db", disc_id[:8])
        return discussion


def _resolve_next_persona(discussion: Discussion, requested_id: Optional[str]) -> str:
    if requested_id:
        return requested_id
        
    participants = [p for p in discussion.personas if not p.is_orchestrator]
    if not participants:
        return None
        
    last_msg = discussion.messages[-1] if discussion.messages else None
    
    if last_msg:
        import re
        content = last_msg.content
        match = re.search(r'\*\*Next:\*\*\s*([^*\n]+)', content, re.IGNORECASE)
        if not match:
            match = re.search(r'\*\*Next:\s*([^*]+)\*\*', content, re.IGNORECASE)
        if not match:
            match = re.search(r'Next:\s*\**([^*\n]+)', content, re.IGNORECASE)
            
        if match:
            extracted_name = match.group(1).strip().lower()
            sorted_participants = sorted(participants, key=lambda x: len(x.name), reverse=True)
            for p in sorted_participants:
                if p.name.lower() in extracted_name:
                    return p.id

    participants_ids = [p.id for p in participants]
    
    # If the last message was from the Orchestrator, its persona_id is None or the orchestrator
    # We should fallback to the participant that spoke BEFORE the orchestrator
    if last_msg and last_msg.persona_id not in participants_ids and len(discussion.messages) > 1:
        # Search backwards to find the last true participant
        for m in reversed(discussion.messages[:-1]):
            if m.persona_id in participants_ids:
                curr_idx = participants_ids.index(m.persona_id)
                return participants_ids[(curr_idx + 1) % len(participants_ids)]
                
    if last_msg and last_msg.persona_id in participants_ids:
        curr_idx = participants_ids.index(last_msg.persona_id)
        return participants_ids[(curr_idx + 1) % len(participants_ids)]
        
    return participants_ids[0]

# ── Root ─────────────────────────────────────────────────────────────────


@app.get("/")
async def root() -> dict[str, str]:
    return {"message": "Welcome to DagBot2 API", "status": "running"}


# ── Discussions ──────────────────────────────────────────────────────────


@app.post(PREFIX + "/discussions/start")
async def start_discussion(body: StartDiscussionRequest) -> Discussion:
    """Create and persist a new discussion."""
    disc_id = str(uuid.uuid4())
    personas = []
    for p in body.personas:
        p_obj = Persona(**p)
        p_obj.id = str(uuid.uuid4())  # Ensure unique ID per discussion instance
        personas.append(p_obj)
        
    discussion = Discussion(
        id=disc_id,
        title=body.title,
        primer=body.primer,
        personas=personas,
        messages=[],
        orchestration_mode=body.orchestration_mode,
        language=body.language,
    )
    with SessionLocal() as db:
        PersistenceService(db).save_discussion(discussion)
    active_discussions.set(disc_id, discussion)
    logger.info("discussion_created id=%s title=%s personas=%d", disc_id[:8], body.title, len(personas))
    return discussion


@app.get(PREFIX + "/discussions")
async def list_discussions() -> list[dict[str, Any]]:
    with SessionLocal() as db:
        return PersistenceService(db).list_discussions()


@app.get(PREFIX + "/discussions/{disc_id}")
async def get_discussion(disc_id: str) -> Discussion:
    return _load_discussion(disc_id)


@app.patch(PREFIX + "/discussions/{disc_id}")
async def rename_discussion(disc_id: str, body: RenameRequest) -> StatusResponse:
    """Rename a discussion."""
    with SessionLocal() as db:
        PersistenceService(db).rename_discussion(disc_id, body.title)
    cached = active_discussions.get(disc_id)
    if cached is not None:
        cached.title = body.title
    logger.info("discussion_renamed id=%s new_title=%s", disc_id[:8], body.title)
    return StatusResponse(title=body.title)


@app.delete(PREFIX + "/discussions/{disc_id}")
async def delete_discussion(disc_id: str) -> StatusResponse:
    with SessionLocal() as db:
        PersistenceService(db).delete_discussion(disc_id)
    active_discussions.delete(disc_id)
    logger.info("discussion_deleted id=%s", disc_id[:8])
    return StatusResponse()


@app.post(PREFIX + "/discussions/{disc_id}/step")
async def step_discussion(disc_id: str, body: StepRequest) -> ChatMessage:
    discussion = _load_discussion(disc_id)
    orchestrator = ArenaOrchestrator(discussion)

    if body.use_orchestrator:
        new_message = await orchestrator.get_orchestrator_turn()
    else:
        persona_id = _resolve_next_persona(discussion, body.persona_id)
        new_message = await orchestrator.get_next_turn(persona_id)

    with SessionLocal() as db:
        PersistenceService(db).save_discussion(discussion)
    return new_message


@app.post(PREFIX + "/discussions/{disc_id}/step/stream")
async def step_discussion_stream(disc_id: str, body: StepRequest):
    """SSE endpoint — streams LLM tokens in real-time."""
    from fastapi.responses import StreamingResponse
    import json as _json

    discussion = _load_discussion(disc_id)
    orchestrator = ArenaOrchestrator(discussion)

    if body.use_orchestrator:
        # Stream orchestrator / moderator turn
        async def generate_orchestrator():
            try:
                orch_persona = next(
                    (p for p in discussion.personas if p.is_orchestrator), None
                )
                orch_id = orch_persona.id if orch_persona else "moderator"
                initial_count = len(discussion.messages)
                async for token in orchestrator.astream_orchestrator_turn():
                    payload = _json.dumps({"token": token, "persona_id": orch_id})
                    yield f"data: {payload}\n\n"
                with SessionLocal() as db:
                    PersistenceService(db).save_discussion(discussion)
                
                if len(discussion.messages) > initial_count:
                    last_msg = discussion.messages[-1]
                    done_payload = _json.dumps({
                        "done": True,
                        "message": last_msg.dict(),
                    }, default=str)
                    yield f"data: {done_payload}\n\n"
                else:
                    err = _json.dumps({"error": "L'orchestrateur n'a généré aucune réponse valide. Le modèle est peut-être incompatible ou surchargé."})
                    yield f"data: {err}\n\n"
            except Exception as exc:
                err = _json.dumps({"error": str(exc)})
                yield f"data: {err}\n\n"

        return StreamingResponse(generate_orchestrator(), media_type="text/event-stream")

    # Stream persona turn
    persona_id = _resolve_next_persona(discussion, body.persona_id)

    async def generate():
        try:
            initial_count = len(discussion.messages)
            async for token in orchestrator.astream_next_turn(persona_id):
                payload = _json.dumps({"token": token, "persona_id": persona_id})
                yield f"data: {payload}\n\n"
            # Persist after stream is complete
            with SessionLocal() as db:
                PersistenceService(db).save_discussion(discussion)
            
            # Signal completion if message was inserted
            if len(discussion.messages) > initial_count:
                last_msg = discussion.messages[-1]
                done_payload = _json.dumps({
                    "done": True,
                    "message": last_msg.dict(),
                }, default=str)
                yield f"data: {done_payload}\n\n"
            else:
                err = _json.dumps({"error": "Le modèle n'a généré aucune réponse valide. Modèle potentiellement incompatible ou surchargé (ex: openrouter/auto)."})
                yield f"data: {err}\n\n"
        except Exception as exc:
            err = _json.dumps({"error": str(exc)})
            yield f"data: {err}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")


@app.post(PREFIX + "/discussions/{disc_id}/summary")
async def summary_discussion(disc_id: str) -> ChatMessage:
    discussion = _load_discussion(disc_id)
    orchestrator = ArenaOrchestrator(discussion)
    new_message = await orchestrator.get_orchestrator_turn()
    
    with SessionLocal() as db:
        PersistenceService(db).save_discussion(discussion)
        
    return new_message


@app.post(PREFIX + "/discussions/{disc_id}/intervene")
async def intervene_discussion(disc_id: str, body: InterveneRequest) -> ChatMessage:
    discussion = _load_discussion(disc_id)
    orchestrator = ArenaOrchestrator(discussion)
    orchestrator.add_human_message(body.content)

    with SessionLocal() as db:
        PersistenceService(db).save_discussion(discussion)
    return discussion.messages[-1]


@app.get(PREFIX + "/discussions/{disc_id}/export")
async def export_discussion(disc_id: str, format: str = "md", include_summary: bool = False):
    """Export a discussion. format=md|html. include_summary=true to generate AI summary."""
    from fastapi.responses import HTMLResponse

    discussion = _load_discussion(disc_id)

    summary_text = None
    if include_summary:
        orchestrator = ArenaOrchestrator(discussion)
        summary_msg = await orchestrator.get_orchestrator_turn()
        summary_text = summary_msg.content
        # Remove the summary message we just generated from the discussion
        discussion.messages = discussion.messages[:-1]

    if format == "html":
        html_content = ExportService.to_html(discussion, summary=summary_text)
        return HTMLResponse(content=html_content)

    md_content = ExportService.to_markdown(discussion, summary=summary_text)
    fd, path = tempfile.mkstemp(suffix=".md")
    with os.fdopen(fd, "w") as f:
        f.write(md_content)
    filename = f"debate_{disc_id[:8]}.md"
    return FileResponse(path, filename=filename, media_type="text/markdown")


# ── Debate Templates ─────────────────────────────────────────────────────

TEMPLATES_PATH = BASE_DIR / "Config" / "debate_templates.json"


@app.get(PREFIX + "/debate-templates")
async def get_debate_templates() -> list[dict[str, Any]]:
    """Return pre-built debate templates."""
    if not TEMPLATES_PATH.exists():
        return []
    with open(TEMPLATES_PATH, "r") as f:
        return json.load(f)


# ── Personas ─────────────────────────────────────────────────────────────


@app.get(PREFIX + "/personas/templates")
async def get_persona_templates() -> list[dict[str, Any]]:
    with open(PERSONAS_PATH, "r") as f:
        templates = json.load(f)
    with SessionLocal() as db:
        saved = PersistenceService(db).list_persona_templates()
        saved_dicts = [p.dict() for p in saved]
        
    merged = {t["id"]: t for t in templates}
    for s in saved_dicts:
        merged[s["id"]] = s
        
    return list(merged.values())


@app.post(PREFIX + "/personas/saved")
async def save_persona(persona: Persona) -> StatusResponse:
    with SessionLocal() as db:
        PersistenceService(db).save_persona_template(persona)
    return StatusResponse(id=persona.id)


@app.delete(PREFIX + "/personas/saved/{persona_id}")
async def delete_persona(persona_id: str) -> StatusResponse:
    with SessionLocal() as db:
        PersistenceService(db).delete_persona_template(persona_id)
    return StatusResponse()


@app.post(PREFIX + "/personas/upload-avatar")
async def upload_persona_avatar(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    ext = os.path.splitext(file.filename)[1] if file.filename else ".png"
    filename = f"{uuid.uuid4()}{ext}"
    file_path = UPLOADS_DIR / filename
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    return {"url": f"/avatars/{filename}"}


# ── Models ───────────────────────────────────────────────────────────────


@app.get(PREFIX + "/models")
async def get_models() -> list[dict[str, Any]]:
    """Fetch models from OpenRouter (cached for 1h) and append NVIDIA models."""
    current_time = time.time()
    if MODELS_CACHE["data"] and (current_time - MODELS_CACHE["last_updated"] < CACHE_TTL):
        return MODELS_CACHE["data"]

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get("https://openrouter.ai/api/v1/models")
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"OpenRouter returned {response.status_code}",
                )
            data = response.json().get("data", [])
            formatted = [
                {
                    "id": m.get("id"),
                    "name": m.get("name"),
                    "is_free": (
                        m.get("pricing", {}).get("prompt") == "0"
                        and m.get("pricing", {}).get("completion") == "0"
                    ),
                    "context_length": m.get("context_length"),
                }
                for m in data
            ]
            
            # Append static NVIDIA model
            formatted.append({
                "id": "z-ai/glm5",
                "name": "NVIDIA GLM-5",
                "is_free": False,
                "context_length": 16384,
            })
            
            # Append placeholder Ollama models
            for ollama_m in ["llama3", "mistral", "phi3"]:
                formatted.append({
                    "id": f"ollama/{ollama_m}",
                    "name": f"Ollama {ollama_m.capitalize()}",
                    "is_free": True,
                    "context_length": 8192,
                })
                
            # Append placeholder vLLM model
            formatted.append({
                "id": "vllm/meta-llama/Llama-2-7b-chat-hf",
                "name": "vLLM Llama-2-7b",
                "is_free": True,
                "context_length": 4096,
            })
            
            MODELS_CACHE["data"] = formatted
            MODELS_CACHE["last_updated"] = current_time
            return formatted
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


# ── Entrypoint ───────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=config["backend"]["host"],
        port=config["backend"]["port"],
        reload=config["backend"]["reload"],
    )
