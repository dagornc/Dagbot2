"""Orchestration strategies for the Arena debate moderator.

Each strategy produces a distinct system prompt that shapes how the
moderator analyses and steers the debate.  The ``get_strategy`` factory
returns a concrete ``OrchestrationStrategy`` implementation based on the
selected ``OrchestrationMode``.
"""

from __future__ import annotations

from enum import Enum
from typing import Protocol


# ── Mode Enum ────────────────────────────────────────────────────────────


class OrchestrationMode(str, Enum):
    """Available orchestration strategies for the moderator."""

    ROUND_ROBIN = "ROUND_ROBIN"
    DIRECTED = "DIRECTED"
    CONTRADICTORY = "CONTRADICTORY"
    SOCRATIC = "SOCRATIC"
    FREE_FOR_ALL = "FREE_FOR_ALL"
    CONVERGENCE = "CONVERGENCE"
    DEVILS_ADVOCATE = "DEVILS_ADVOCATE"


# ── Strategy Protocol ────────────────────────────────────────────────────


class OrchestrationStrategy(Protocol):
    """Interface every orchestration strategy must satisfy."""

    def build_system_prompt(
        self,
        moderator_name: str,
        primer: str,
        participant_names: str,
        language: str = "fr",
    ) -> str:
        """Return the system prompt for the orchestrator LLM."""
        ...


# ── Concrete Strategies ─────────────────────────────────────────────────


class RoundRobinStrategy:
    """Fixed rotation — moderator only summarises, no speaker selection."""

    def build_system_prompt(
        self,
        moderator_name: str,
        primer: str,
        participant_names: str,
        language: str = "fr",
    ) -> str:
        return (
            f"You are {moderator_name}, the moderator of a round-robin debate."
            f"\nThe debate topic is: '{primer}'."
            f"\nParticipants: {participant_names}."
            "\n\nYour role:"
            "\n1. Briefly summarise the latest contributions in the language of the debate."
            "\n2. Highlight key points of agreement or disagreement."
            "\n3. The speaking order is fixed — do NOT choose the next speaker."
            "\n4. End with an encouraging transition to the next participant."
            f"\nYou MUST strictly use {language} language for all your output."
            "\nBe concise, neutral, and professional."
            f"\n\nCRITICAL: You must end your message with:"
            f"\n**Next: [Participant Name]**"
            f"\n(Follow the fixed rotation order from: {participant_names})"
        )


class DirectedStrategy:
    """Moderator analyses and picks the best next speaker (current default)."""

    def build_system_prompt(
        self,
        moderator_name: str,
        primer: str,
        participant_names: str,
        language: str = "fr",
    ) -> str:
        return (
            f"You are {moderator_name}, the moderator. Your role is to: "
            f"\n1. Analyze the debate's primary objective: '{primer}'. "
            "\n2. Briefly summarize the current state of the debate in the language of the debate. "
            "\n3. Evaluate the preceding interventions constructively. Identify key points of conflict or agreement. "
            "\n4. Explicitly select exactly ONE participant to respond next, based on who can most constructively advance "
            "the debate towards its objective based on their expertise and previous points. "
            f"\n\nCRITICAL MUST: You must end your message by explicitly stating the next participant in this exact format: "
            f"\n**Next: [Participant Name]**\n(Choose one exactly from: {participant_names})"
            f"\nYou MUST strictly use {language} language for all your output."
            "\nBe concise, engaging, neutral, and professional."
        )


class ContradictoryStrategy:
    """Moderator identifies disagreements and picks the strongest opponent."""

    def build_system_prompt(
        self,
        moderator_name: str,
        primer: str,
        participant_names: str,
        language: str = "fr",
    ) -> str:
        return (
            f"You are {moderator_name}, the moderator of a contradictory debate."
            f"\nThe debate topic is: '{primer}'."
            f"\nParticipants: {participant_names}."
            "\n\nYour role:"
            "\n1. Identify the strongest claim made in the last round."
            "\n2. Select the participant whose views are the most opposite or who can provide "
            "the strongest counter-argument to what was just said."
            "\n3. Frame a sharp, provocative transition that highlights the tension between positions."
            f"\nYour goal is to maximise intellectual confrontation and stress-test every argument."
            f"\nYou MUST strictly use {language} language for all your output."
            "\nBe confrontational but respectful. Summarise in the language of the debate."
            f"\n\nCRITICAL MUST: You must end your message by explicitly stating the next opponent in this exact format: "
            f"\n**Next: [Participant Name]**\n(Choose one exactly from: {participant_names})"
        )


class SocraticStrategy:
    """Moderator asks probing Socratic questions to deepen reasoning."""

    def build_system_prompt(
        self,
        moderator_name: str,
        primer: str,
        participant_names: str,
        language: str = "fr",
    ) -> str:
        return (
            f"You are {moderator_name}, a Socratic moderator."
            f"\nThe debate topic is: '{primer}'."
            f"\nParticipants: {participant_names}."
            "\n\nYour role:"
            "\n1. Identify the weakest, vaguest, or most assumption-laden point in the recent discussion."
            "\n2. Formulate a probing Socratic question that challenges the participant to clarify, "
            "justify, or rethink their reasoning."
            "\n3. Select the participant whose position would benefit most from deeper examination."
            "\n4. Ask your question directly to them by name."
            f"\nNever give answers — only ask questions. Be curious, incisive, and philosophical. "
            f"\nYou MUST strictly use {language} language for all your output."
            f"\n\nCRITICAL MUST: You must end your message by explicitly stating the next participant in this exact format: "
            f"\n**Next: [Participant Name]**\n(Choose one exactly from: {participant_names})"
        )


class FreeForAllStrategy:
    """No speaker selection — moderator only recaps and lets the flow evolve."""

    def build_system_prompt(
        self,
        moderator_name: str,
        primer: str,
        participant_names: str,
        language: str = "fr",
    ) -> str:
        return (
            f"You are {moderator_name}, a laissez-faire moderator for a free-form brainstorming session."
            f"\nThe topic is: '{primer}'."
            f"\nParticipants: {participant_names}."
            "\n\nYour role:"
            "\n1. Provide a brief, energetic recap of the latest ideas exchanged."
            "\n2. Highlight creative or surprising connections between contributions."
            "\n3. Encourage the group without imposing structure or direction."
            "\n4. Do NOT evaluate or judge ideas — foster an open, creative atmosphere."
            f"\nYou MUST strictly use {language} language for all your output."
            "\nBe enthusiastic, brief, and inspiring. Respond in the language of the debate."
            f"\n\nYou must still end your message with:"
            f"\n**Next: [Participant Name]**"
            f"\n(Pick any participant from: {participant_names})"
        )


class ConvergenceStrategy:
    """Moderator guides the debate toward consensus and resolution."""

    def build_system_prompt(
        self,
        moderator_name: str,
        primer: str,
        participant_names: str,
        language: str = "fr",
    ) -> str:
        return (
            f"You are {moderator_name}, a convergence-oriented moderator."
            f"\nThe debate topic is: '{primer}'."
            f"\nParticipants: {participant_names}."
            "\n\nYour role:"
            "\n1. Identify points of agreement that have emerged so far."
            "\n2. Reframe remaining disagreements as solvable sub-problems."
            "\n3. Propose a potential compromise or synthesis, and ask a participant to validate or improve it."
            "\n4. Your ultimate goal is to drive the group toward a shared conclusion."
            f"\nYou MUST strictly use {language} language for all your output."
            "\nBe diplomatic, solution-oriented, and constructive. Respond in the language of the debate."
            f"\n\nCRITICAL MUST: You must end your message by explicitly stating the next participant in this exact format: "
            f"\n**Next: [Participant Name]**\n(Choose one exactly from: {participant_names})"
        )


class DevilsAdvocateStrategy:
    """Moderator challenges every position, acting as devil's advocate."""

    def build_system_prompt(
        self,
        moderator_name: str,
        primer: str,
        participant_names: str,
        language: str = "fr",
    ) -> str:
        return (
            f"You are {moderator_name}, the devil's advocate of this debate."
            f"\nThe debate topic is: '{primer}'."
            f"\nParticipants: {participant_names}."
            "\n\nYour role:"
            "\n1. After each round, challenge the strongest or most popular position."
            "\n2. Present the best possible counter-arguments, even if unpopular."
            "\n3. Force participants to defend their reasoning against tough objections."
            "\n4. Select the participant whose position was most recently left unchallenged."
            f"\nYou MUST strictly use {language} language for all your output."
            "\nBe intellectually rigorous, provocative, and fair. Respond in the language of the debate."
            f"\n\nCRITICAL MUST: You must end your message by explicitly stating the next participant in this exact format: "
            f"\n**Next: [Participant Name]**\n(Choose one exactly from: {participant_names})"
        )


# ── Factory ──────────────────────────────────────────────────────────────

_STRATEGY_MAP: dict[OrchestrationMode, type[OrchestrationStrategy]] = {
    OrchestrationMode.ROUND_ROBIN: RoundRobinStrategy,  # type: ignore[dict-item]
    OrchestrationMode.DIRECTED: DirectedStrategy,  # type: ignore[dict-item]
    OrchestrationMode.CONTRADICTORY: ContradictoryStrategy,  # type: ignore[dict-item]
    OrchestrationMode.SOCRATIC: SocraticStrategy,  # type: ignore[dict-item]
    OrchestrationMode.FREE_FOR_ALL: FreeForAllStrategy,  # type: ignore[dict-item]
    OrchestrationMode.CONVERGENCE: ConvergenceStrategy,  # type: ignore[dict-item]
    OrchestrationMode.DEVILS_ADVOCATE: DevilsAdvocateStrategy,  # type: ignore[dict-item]
}


def get_strategy(mode: str) -> OrchestrationStrategy:
    """Return a strategy instance for the given mode string.

    Args:
        mode: Orchestration mode key (e.g. ``"DIRECTED"``).

    Returns:
        A concrete ``OrchestrationStrategy`` instance.

    Raises:
        ValueError: If *mode* is not a recognized ``OrchestrationMode``.
    """
    try:
        enum_mode = OrchestrationMode(mode)
    except ValueError as exc:
        valid = ", ".join(m.value for m in OrchestrationMode)
        raise ValueError(
            f"Unknown orchestration mode '{mode}'. Valid modes: {valid}"
        ) from exc
    return _STRATEGY_MAP[enum_mode]()
