"""
Unit tests for ArenaOrchestrator and _resolve_next_persona.

All LLM calls are mocked — no API key or network access required.
"""
import sys
from pathlib import Path
from datetime import datetime
from typing import AsyncIterator
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

# Ensure backend root is importable
sys.path.insert(0, str(Path(__file__).parent))

from models import Discussion, Persona, ChatMessage, LLMConfig
from services.debate.orchestrator import ArenaOrchestrator


# ── Fixtures ────────────────────────────────────────────────────────────

def _llm_config() -> LLMConfig:
    return LLMConfig(provider="OPENROUTER", model_name="test-model", temperature=0.5)


def _make_discussion(
    personas: list[Persona] | None = None,
    messages: list[ChatMessage] | None = None,
) -> Discussion:
    if personas is None:
        personas = [
            Persona(id="p1", name="Alice", role="Scientist", description="Logical.", llm_config=_llm_config()),
            Persona(id="p2", name="Bob", role="Philosopher", description="Thoughtful.", llm_config=_llm_config()),
        ]
    return Discussion(
        id="disc-1",
        title="Test Debate",
        primer="Is AI conscious?",
        personas=personas,
        messages=messages or [],
    )


def _mock_ai_response(text: str) -> MagicMock:
    """Create a mock LLM response object with `.content`."""
    resp = MagicMock()
    resp.content = text
    return resp


async def _mock_astream(tokens: list[str]):
    """Async generator yielding mock chunks."""
    for t in tokens:
        chunk = MagicMock()
        chunk.content = t
        yield chunk


# ── Tests: _build_context ───────────────────────────────────────────────


class TestBuildContext:
    """Validates LangChain message list construction."""

    def test_empty_discussion(self) -> None:
        discussion = _make_discussion()
        orch = ArenaOrchestrator(discussion)
        persona = discussion.personas[0]  # Alice
        msgs = orch._build_context(persona)

        # SystemMessage + HumanMessage (primer)
        assert len(msgs) == 2
        assert "Alice" in msgs[0].content
        assert "Scientist" in msgs[0].content
        assert discussion.primer in msgs[1].content

    def test_with_prior_messages(self) -> None:
        discussion = _make_discussion(messages=[
            ChatMessage(role="assistant", persona_id="p1", content="I think yes."),
            ChatMessage(role="assistant", persona_id="p2", content="I disagree."),
        ])
        orch = ArenaOrchestrator(discussion)
        msgs = orch._build_context(discussion.personas[0])

        # SystemMessage + Primer + 2 conversation msgs
        assert len(msgs) == 4
        # Alice's own message should be AIMessage
        assert msgs[2].__class__.__name__ == "AIMessage"
        # Bob's message should be HumanMessage with [Bob] prefix
        assert "[Bob]" in msgs[3].content

    def test_max_words_in_system_prompt(self) -> None:
        persona = Persona(
            id="p1", name="Alice", role="Scientist",
            description="Logical.", llm_config=_llm_config(), max_words=150,
        )
        discussion = _make_discussion(personas=[persona])
        orch = ArenaOrchestrator(discussion)
        msgs = orch._build_context(persona)

        assert "150 mots" in msgs[0].content

    def test_moderator_message_prefix(self) -> None:
        """Messages with persona_id=None should show as 'Modérateur'."""
        discussion = _make_discussion(messages=[
            ChatMessage(role="assistant", persona_id=None, content="Summary."),
        ])
        orch = ArenaOrchestrator(discussion)
        msgs = orch._build_context(discussion.personas[0])

        assert "[Modérateur]" in msgs[2].content


# ── Tests: get_next_turn ────────────────────────────────────────────────


class TestGetNextTurn:
    """Validates standard persona turn generation."""

    @pytest.mark.asyncio
    async def test_returns_message_with_correct_persona_id(self) -> None:
        discussion = _make_discussion()
        orch = ArenaOrchestrator(discussion)

        mock_model = AsyncMock()
        mock_model.ainvoke.return_value = _mock_ai_response("AI is fascinating.")

        with patch("services.debate.orchestrator.llm_pool") as mock_pool:
            mock_pool.get_model.return_value = mock_model
            msg = await orch.get_next_turn("p1")

        assert msg.persona_id == "p1"
        assert msg.content == "AI is fascinating."
        assert msg.role == "assistant"
        assert len(discussion.messages) == 1

    @pytest.mark.asyncio
    async def test_raises_for_unknown_persona(self) -> None:
        discussion = _make_discussion()
        orch = ArenaOrchestrator(discussion)

        with pytest.raises(ValueError, match="not found"):
            await orch.get_next_turn("unknown-id")

    @pytest.mark.asyncio
    async def test_raises_for_persona_without_llm_config(self) -> None:
        persona = Persona(id="bare", name="Bare", role="R", description="D", llm_config=None)
        discussion = _make_discussion(personas=[persona])
        orch = ArenaOrchestrator(discussion)

        with pytest.raises(ValueError, match="no LLM configuration"):
            await orch.get_next_turn("bare")


# ── Tests: get_orchestrator_turn ────────────────────────────────────────


class TestGetOrchestratorTurn:

    @pytest.mark.asyncio
    async def test_returns_message_with_orchestrator_persona_id(self) -> None:
        """Bug #1 regression: persona_id must be the orchestrator's ID, not None."""
        orch_persona = Persona(
            id="orch-42", name="Modérateur", role="Modérateur",
            description="The moderator.", is_orchestrator=True, llm_config=_llm_config(),
        )
        discussion = _make_discussion(
            personas=[
                Persona(id="p1", name="Alice", role="Scientist", description="D", llm_config=_llm_config()),
                orch_persona,
            ],
            messages=[ChatMessage(role="assistant", persona_id="p1", content="Initial point.")],
        )
        orch = ArenaOrchestrator(discussion)

        mock_model = AsyncMock()
        mock_model.ainvoke.return_value = _mock_ai_response("Good debate. **Next: Alice**")

        with patch("services.debate.orchestrator.llm_pool") as mock_pool:
            mock_pool.get_model.return_value = mock_model
            msg = await orch.get_orchestrator_turn()

        assert msg.persona_id == "orch-42"
        assert "Next: Alice" in msg.content

    @pytest.mark.asyncio
    async def test_creates_fallback_orchestrator_when_missing(self) -> None:
        """When no is_orchestrator persona exists, a temporary one is created."""
        discussion = _make_discussion()  # No orchestrator persona
        orch = ArenaOrchestrator(discussion)

        mock_model = AsyncMock()
        mock_model.ainvoke.return_value = _mock_ai_response("Fallback summary.")

        with patch("services.debate.orchestrator.llm_pool") as mock_pool:
            mock_pool.get_model.return_value = mock_model
            msg = await orch.get_orchestrator_turn()

        # persona_id should be a UUID string, not None
        assert msg.persona_id is not None
        assert len(msg.persona_id) > 0
        assert msg.content == "Fallback summary."

    @pytest.mark.asyncio
    async def test_context_includes_participant_names(self) -> None:
        discussion = _make_discussion()
        orch_persona = Persona(
            id="orch", name="Mod", role="Mod", description="D",
            is_orchestrator=True, llm_config=_llm_config(),
        )
        discussion.personas.append(orch_persona)
        orch = ArenaOrchestrator(discussion)

        mock_model = AsyncMock()
        mock_model.ainvoke.return_value = _mock_ai_response("Summary.")

        captured_msgs: list = []

        async def capture_invoke(msgs):
            captured_msgs.extend(msgs)
            return _mock_ai_response("Summary.")

        mock_model.ainvoke = capture_invoke

        with patch("services.debate.orchestrator.llm_pool") as mock_pool:
            mock_pool.get_model.return_value = mock_model
            await orch.get_orchestrator_turn()

        system_content = captured_msgs[0].content
        assert "Alice" in system_content
        assert "Bob" in system_content


# ── Tests: astream_next_turn ────────────────────────────────────────────


class TestStreamNextTurn:

    @pytest.mark.asyncio
    async def test_streams_tokens_and_persists(self) -> None:
        discussion = _make_discussion()
        orch = ArenaOrchestrator(discussion)

        mock_model = MagicMock()
        tokens = ["Hello", " world", "!"]
        mock_model.astream = lambda msgs: _mock_astream(tokens)

        with patch("services.debate.orchestrator.llm_pool") as mock_pool:
            mock_pool.get_model.return_value = mock_model

            collected: list[str] = []
            async for tok in orch.astream_next_turn("p1"):
                collected.append(tok)

        assert collected == tokens
        assert len(discussion.messages) == 1
        assert discussion.messages[0].content == "Hello world!"
        assert discussion.messages[0].persona_id == "p1"

    @pytest.mark.asyncio
    async def test_raises_for_unknown_persona(self) -> None:
        discussion = _make_discussion()
        orch = ArenaOrchestrator(discussion)

        with pytest.raises(ValueError, match="not found"):
            async for _ in orch.astream_next_turn("nope"):
                pass


# ── Tests: astream_orchestrator_turn ────────────────────────────────────


class TestStreamOrchestratorTurn:

    @pytest.mark.asyncio
    async def test_streams_and_uses_orchestrator_persona_id(self) -> None:
        orch_persona = Persona(
            id="orch-99", name="Mod", role="Mod", description="D",
            is_orchestrator=True, llm_config=_llm_config(),
        )
        discussion = _make_discussion(
            personas=[
                Persona(id="p1", name="Alice", role="S", description="D", llm_config=_llm_config()),
                orch_persona,
            ],
        )
        orch = ArenaOrchestrator(discussion)

        mock_model = MagicMock()
        tokens = ["Good", " debate", ". **Next: Alice**"]
        mock_model.astream = lambda msgs: _mock_astream(tokens)

        with patch("services.debate.orchestrator.llm_pool") as mock_pool:
            mock_pool.get_model.return_value = mock_model

            collected: list[str] = []
            async for tok in orch.astream_orchestrator_turn():
                collected.append(tok)

        assert collected == tokens
        assert len(discussion.messages) == 1
        assert discussion.messages[0].persona_id == "orch-99"
        assert "Next: Alice" in discussion.messages[0].content


# ── Tests: add_human_message ────────────────────────────────────────────


class TestAddHumanMessage:

    def test_adds_user_message(self) -> None:
        discussion = _make_discussion()
        orch = ArenaOrchestrator(discussion)
        orch.add_human_message("What about ethics?")

        assert len(discussion.messages) == 1
        msg = discussion.messages[0]
        assert msg.role == "user"
        assert msg.content == "What about ethics?"
        assert msg.persona_id is None


# ── Tests: _resolve_next_persona ────────────────────────────────────────


class TestResolveNextPersona:
    """Tests the regex-based persona resolution logic from main.py."""

    @pytest.fixture(autouse=True)
    def _import_resolver(self):
        """Import the function under test — lazy to avoid main.py side-effects."""
        from main import _resolve_next_persona
        self.resolve = _resolve_next_persona

    def _disc(self, messages: list[ChatMessage] | None = None) -> Discussion:
        return _make_discussion(messages=messages or [])

    # ── Explicit request ID ──

    def test_returns_requested_id_directly(self) -> None:
        disc = self._disc()
        assert self.resolve(disc, "p2") == "p2"

    # ── Regex patterns ──

    def test_next_bold_name_bold(self) -> None:
        """Pattern: **Next: Alice**"""
        disc = self._disc([ChatMessage(role="assistant", content="Summary. **Next: Alice**")])
        assert self.resolve(disc, None) == "p1"

    def test_next_bold_colon_bold_name(self) -> None:
        """Pattern: **Next:** Alice"""
        disc = self._disc([ChatMessage(role="assistant", content="Summary. **Next:** Alice")])
        assert self.resolve(disc, None) == "p1"

    def test_next_no_stars(self) -> None:
        """Pattern: Next: Bob"""
        disc = self._disc([ChatMessage(role="assistant", content="Summary. Next: Bob")])
        assert self.resolve(disc, None) == "p2"

    def test_next_with_extra_text(self) -> None:
        """Pattern: **Next: Bob** with surrounding text"""
        disc = self._disc([
            ChatMessage(role="assistant", content="Great points. **Next: Bob** — your turn!"),
        ])
        assert self.resolve(disc, None) == "p2"

    # ── Fallback: round-robin ──

    def test_round_robin_from_first(self) -> None:
        disc = self._disc([ChatMessage(role="assistant", persona_id="p1", content="Hello.")])
        assert self.resolve(disc, None) == "p2"

    def test_round_robin_wraps(self) -> None:
        disc = self._disc([ChatMessage(role="assistant", persona_id="p2", content="Hello.")])
        assert self.resolve(disc, None) == "p1"

    def test_empty_discussion_returns_first(self) -> None:
        disc = self._disc()
        assert self.resolve(disc, None) == "p1"

    # ── Fallback: skip orchestrator ──

    def test_skips_orchestrator_in_round_robin(self) -> None:
        disc = self._disc([
            ChatMessage(role="assistant", persona_id="p1", content="Point."),
            ChatMessage(role="assistant", persona_id=None, content="Summary without Next:"),
        ])
        # Last msg is from orchestrator (persona_id=None), should go to next after p1 → p2
        assert self.resolve(disc, None) == "p2"
