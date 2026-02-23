"""Unit tests for orchestration strategies.

Validates that each strategy produces correct prompts and that
the ``get_strategy`` factory resolves modes properly.
"""

import sys
from pathlib import Path

import pytest

# Ensure backend is importable
sys.path.insert(0, str(Path(__file__).parent.parent / "Code" / "Backend"))

from services.debate.strategies import (
    OrchestrationMode,
    get_strategy,
    RoundRobinStrategy,
    DirectedStrategy,
    ContradictoryStrategy,
    SocraticStrategy,
    FreeForAllStrategy,
    ConvergenceStrategy,
    DevilsAdvocateStrategy,
)


MODERATOR = "Modérateur IA"
PRIMER = "L'IA va-t-elle remplacer les développeurs ?"
PARTICIPANTS = "Alice, Bob, Charlie"


# ── Factory tests ────────────────────────────────────────────────────────

class TestGetStrategyFactory:
    """Verify get_strategy returns the correct concrete type."""

    @pytest.mark.parametrize(
        "mode, expected_type",
        [
            ("ROUND_ROBIN", RoundRobinStrategy),
            ("DIRECTED", DirectedStrategy),
            ("CONTRADICTORY", ContradictoryStrategy),
            ("SOCRATIC", SocraticStrategy),
            ("FREE_FOR_ALL", FreeForAllStrategy),
            ("CONVERGENCE", ConvergenceStrategy),
            ("DEVILS_ADVOCATE", DevilsAdvocateStrategy),
        ],
    )
    def test_returns_correct_strategy(self, mode: str, expected_type: type) -> None:
        strategy = get_strategy(mode)
        assert isinstance(strategy, expected_type)

    def test_unknown_mode_raises_value_error(self) -> None:
        with pytest.raises(ValueError, match="Unknown orchestration mode"):
            get_strategy("INVALID_MODE")

    def test_enum_has_seven_members(self) -> None:
        assert len(OrchestrationMode) == 7


# ── Prompt content tests ────────────────────────────────────────────────

class TestStrategyPrompts:
    """Validate prompt content for each strategy."""

    @pytest.mark.parametrize("mode", [m.value for m in OrchestrationMode])
    def test_prompt_contains_participants(self, mode: str) -> None:
        strategy = get_strategy(mode)
        prompt = strategy.build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        assert PARTICIPANTS in prompt

    @pytest.mark.parametrize("mode", [m.value for m in OrchestrationMode])
    def test_prompt_contains_primer(self, mode: str) -> None:
        strategy = get_strategy(mode)
        prompt = strategy.build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        assert PRIMER in prompt

    @pytest.mark.parametrize("mode", [m.value for m in OrchestrationMode])
    def test_prompt_contains_moderator_name(self, mode: str) -> None:
        strategy = get_strategy(mode)
        prompt = strategy.build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        assert MODERATOR in prompt

    @pytest.mark.parametrize("mode", [m.value for m in OrchestrationMode])
    def test_prompt_is_non_empty(self, mode: str) -> None:
        strategy = get_strategy(mode)
        prompt = strategy.build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        assert len(prompt) > 50


# ── Mode-specific behavioural tests ─────────────────────────────────────

class TestRoundRobin:
    """Round-robin should NOT encourage speaker selection."""

    def test_no_explicit_choose_language(self) -> None:
        prompt = get_strategy("ROUND_ROBIN").build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        prompt_lower = prompt.lower()
        assert "do not choose" in prompt_lower or "fixed" in prompt_lower


class TestContradictory:
    """Contradictory mode should mention opposition."""

    def test_mentions_opponent_or_counter(self) -> None:
        prompt = get_strategy("CONTRADICTORY").build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        prompt_lower = prompt.lower()
        assert "opposite" in prompt_lower or "counter" in prompt_lower or "opponent" in prompt_lower


class TestSocratic:
    """Socratic mode should focus on questioning."""

    def test_mentions_question(self) -> None:
        prompt = get_strategy("SOCRATIC").build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        assert "question" in prompt.lower()


class TestFreeForAll:
    """Free-for-all should not impose strict direction."""

    def test_mentions_brainstorming_or_creative(self) -> None:
        prompt = get_strategy("FREE_FOR_ALL").build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        prompt_lower = prompt.lower()
        assert "brainstorming" in prompt_lower or "creative" in prompt_lower


class TestConvergence:
    """Convergence should mention consensus or agreement."""

    def test_mentions_consensus_or_agreement(self) -> None:
        prompt = get_strategy("CONVERGENCE").build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        prompt_lower = prompt.lower()
        assert "consensus" in prompt_lower or "agreement" in prompt_lower or "compromise" in prompt_lower


class TestDevilsAdvocate:
    """Devil's advocate should mention challenge."""

    def test_mentions_challenge_or_devil(self) -> None:
        prompt = get_strategy("DEVILS_ADVOCATE").build_system_prompt(MODERATOR, PRIMER, PARTICIPANTS)
        prompt_lower = prompt.lower()
        assert "challenge" in prompt_lower or "devil" in prompt_lower
