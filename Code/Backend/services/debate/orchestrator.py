"""Arena Orchestrator Service.

This module provides the ArenaOrchestrator class which manages the flow of
the debate, handling both regular participant turns and moderator interventions.
"""

from typing import Optional, AsyncGenerator
import uuid
from datetime import datetime
from models import Discussion, Persona, ChatMessage, LLMConfig
from services.llm_pool import llm_pool
from services.debate.strategies import get_strategy
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage

class ArenaOrchestrator:
    """Orchestrates the debate by managing turns and applying strategies.

    Attributes:
        discussion (Discussion): The discussion context being orchestrated.
    """
    def __init__(self, discussion: Discussion):
        self.discussion = discussion

    async def get_orchestrator_turn(self) -> ChatMessage:
        """
        Special turn for the orchestrator to summarize or redirect the debate.
        Uses the orchestration strategy defined on the discussion.
        """
        orchestrator = next((p for p in self.discussion.personas if p.is_orchestrator), None)
        if not orchestrator:
            import uuid
            orchestrator = Persona(
                id=str(uuid.uuid4()),
                name="Modérateur (IA)",
                role="Modérateur",
                description="Modérateur du système.",
                is_orchestrator=True,
                llm_config=LLMConfig(provider="OPENROUTER", model_name="google/gemini-2.0-flash-001")
            )

        model = llm_pool.get_model(orchestrator.llm_config)

        participant_names = ", ".join([p.name for p in self.discussion.personas if not p.is_orchestrator])
        strategy = get_strategy(self.discussion.orchestration_mode)
        system_prompt = strategy.build_system_prompt(
            moderator_name=orchestrator.name,
            primer=self.discussion.primer,
            participant_names=participant_names,
            language=self.discussion.language,
        )

        messages = [SystemMessage(content=system_prompt)]
        for msg in self.discussion.messages[-5:]: # Last 5 messages for context
            p_name = next((p.name for p in self.discussion.personas if p.id == msg.persona_id), 'System')
            messages.append(HumanMessage(content=f"[{p_name}]: {msg.content}"))
            
        messages.append(HumanMessage(content="Veuillez générer le résumé et poser la prochaine question maintenant."))
            
        response = await model.ainvoke(messages)
        content = str(response.content)

        new_message = ChatMessage(
            role="assistant",
            persona_id=orchestrator.id,
            content=content,
            timestamp=datetime.now()
        )
        self.discussion.messages.append(new_message)
        return new_message

    def _build_context(self, persona: Persona) -> list:
        """Build the LangChain message list for a persona turn."""
        prompt = f"You are {persona.name}, a {persona.role}. {persona.description}"
        if persona.max_words is not None and persona.max_words > 0:
            prompt += f"\nTu dois limiter ta réponse à un maximum de {persona.max_words} mots."
            
        prompt += f"\n\nYou MUST strictly use {self.discussion.language} language for all your output."
            
        messages = [SystemMessage(content=prompt)]
        messages.append(HumanMessage(content=f"Background context (Primer): {self.discussion.primer}"))
        for msg in self.discussion.messages:
            if msg.role == "assistant" and msg.persona_id == persona.id:
                messages.append(AIMessage(content=msg.content))
            else:
                p_name = next((p.name for p in self.discussion.personas if p.id == msg.persona_id), 'Modérateur' if msg.persona_id is None else 'System')
                prefix = f"[{p_name}]: "
                messages.append(HumanMessage(content=f"{prefix}{msg.content}"))
        return messages

    async def get_next_turn(self, persona_id: str) -> ChatMessage:
        """
        Triggers the next turn for a specific persona.
        """
        persona = next((p for p in self.discussion.personas if p.id == persona_id), None)
        if not persona:
            raise ValueError(f"Persona {persona_id} not found in discussion")
        if not persona.llm_config:
            raise ValueError(f"Persona {persona_id} has no LLM configuration")

        model = llm_pool.get_model(persona.llm_config)
        messages = self._build_context(persona)

        response = await model.ainvoke(messages)
        content = str(response.content)

        new_message = ChatMessage(
            role="assistant",
            persona_id=persona.id,
            content=content,
            timestamp=datetime.now()
        )
        self.discussion.messages.append(new_message)
        self.discussion.updated_at = datetime.now()
        return new_message

    async def astream_next_turn(self, persona_id: str) -> AsyncGenerator[str, None]:
        """
        Stream the next turn token-by-token via LangChain astream.
        Yields individual text chunks.  After iteration completes the full
        message is persisted on self.discussion.
        """
        persona = next((p for p in self.discussion.personas if p.id == persona_id), None)
        if not persona:
            raise ValueError(f"Persona {persona_id} not found in discussion")
        if not persona.llm_config:
            raise ValueError(f"Persona {persona_id} has no LLM configuration")

        model = llm_pool.get_model(persona.llm_config)
        messages = self._build_context(persona)

        chunks: list[str] = []
        try:
            async for chunk in model.astream(messages):
                token = str(chunk.content)
                if token:
                    chunks.append(token)
                    yield token
        except Exception as e:
            import logging
            logging.error(f"Error during astream_next_turn for persona {persona.name}: {e}", exc_info=True)
            raise e

        full_content = "".join(chunks)
        if full_content.strip():
            new_message = ChatMessage(
                role="assistant",
                persona_id=persona.id,
                content=full_content,
                timestamp=datetime.now(),
            )
            self.discussion.messages.append(new_message)
            self.discussion.updated_at = datetime.now()

    async def astream_orchestrator_turn(self) -> AsyncGenerator[str, None]:
        """
        Stream the orchestrator/moderator turn token-by-token.
        Yields individual text chunks. After iteration the full
        message is persisted on self.discussion.
        """
        orchestrator = next(
            (p for p in self.discussion.personas if p.is_orchestrator), None
        )
        if not orchestrator:
            orchestrator = Persona(
                id=str(uuid.uuid4()),
                name="Modérateur (IA)",
                role="Modérateur",
                description="Modérateur du système.",
                is_orchestrator=True,
                llm_config=LLMConfig(
                    provider="OPENROUTER",
                    model_name="google/gemini-2.0-flash-001",
                ),
            )

        model = llm_pool.get_model(orchestrator.llm_config)

        participant_names = ", ".join(
            [p.name for p in self.discussion.personas if not p.is_orchestrator]
        )
        strategy = get_strategy(self.discussion.orchestration_mode)
        system_prompt = strategy.build_system_prompt(
            moderator_name=orchestrator.name,
            primer=self.discussion.primer,
            participant_names=participant_names,
            language=self.discussion.language,
        )

        messages = [SystemMessage(content=system_prompt)]
        for msg in self.discussion.messages[-5:]:
            p_name = next(
                (p.name for p in self.discussion.personas if p.id == msg.persona_id),
                "System",
            )
            messages.append(HumanMessage(content=f"[{p_name}]: {msg.content}"))

        messages.append(
            HumanMessage(
                content="Veuillez générer le résumé et poser la prochaine question maintenant."
            )
        )

        chunks: list[str] = []
        try:
            async for chunk in model.astream(messages):
                token = str(chunk.content)
                if token:
                    chunks.append(token)
                    yield token
        except Exception as e:
            import logging
            logging.error(f"Error during astream_orchestrator_turn: {e}", exc_info=True)
            raise e

        full_content = "".join(chunks)
        if full_content.strip():
            new_message = ChatMessage(
                role="assistant",
                persona_id=orchestrator.id,
                content=full_content,
                timestamp=datetime.now(),
            )
            self.discussion.messages.append(new_message)
            self.discussion.updated_at = datetime.now()

    def add_human_message(self, content: str):
        """
        Adds a human intervention message to the discussion.
        """
        new_message = ChatMessage(
            role="user",
            content=content,
            timestamp=datetime.now()
        )
        self.discussion.messages.append(new_message)
        self.discussion.updated_at = datetime.now()
