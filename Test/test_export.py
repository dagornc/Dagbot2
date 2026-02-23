"""Unit tests for ExportService."""

import sys
from datetime import datetime
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent / "Code" / "Backend"))

from models import Discussion, Persona, ChatMessage, LLMConfig
from services.export import ExportService


def _make_discussion() -> Discussion:
    """Create a minimal discussion fixture."""
    return Discussion(
        id="test-123",
        title="Test Debate",
        primer="Is AI conscious?",
        personas=[
            Persona(
                id="p1",
                name="Einstein",
                role="Physicist",
                description="A brilliant theoretical physicist.",
                llm_config=LLMConfig(provider="OPENROUTER", model_name="test/model"),
            ),
            Persona(id="p2", name="Skeptic", role="Analyst", description="A critical thinker."),
        ],
        messages=[
            ChatMessage(
                role="assistant",
                persona_id="p1",
                content="I believe consciousness is fundamental.",
                timestamp=datetime(2026, 1, 1, 10, 0, 0),
            ),
            ChatMessage(
                role="assistant",
                persona_id="p2",
                content="That claim requires evidence.",
                timestamp=datetime(2026, 1, 1, 10, 0, 30),
            ),
        ],
    )


class TestExportMarkdown:
    """Test markdown export."""

    def test_contains_title(self) -> None:
        md = ExportService.to_markdown(_make_discussion())
        assert "Test Debate" in md

    def test_contains_participants(self) -> None:
        md = ExportService.to_markdown(_make_discussion())
        assert "Einstein" in md
        assert "Physicist" in md

    def test_contains_messages(self) -> None:
        md = ExportService.to_markdown(_make_discussion())
        assert "consciousness is fundamental" in md
        assert "requires evidence" in md

    def test_summary_included_when_provided(self) -> None:
        md = ExportService.to_markdown(_make_discussion(), summary="Both sides agree.")
        assert "Résumé IA" in md
        assert "Both sides agree." in md

    def test_summary_absent_when_none(self) -> None:
        md = ExportService.to_markdown(_make_discussion())
        assert "Résumé IA" not in md


class TestExportHTML:
    """Test HTML export."""

    def test_valid_html(self) -> None:
        html = ExportService.to_html(_make_discussion())
        assert html.startswith("<!DOCTYPE html>")
        assert "</html>" in html

    def test_contains_inline_css(self) -> None:
        html = ExportService.to_html(_make_discussion())
        assert "<style>" in html

    def test_messages_in_html(self) -> None:
        html = ExportService.to_html(_make_discussion())
        assert "consciousness is fundamental" in html
        assert "requires evidence" in html

    def test_summary_in_html(self) -> None:
        html = ExportService.to_html(_make_discussion(), summary="Summary here.")
        assert "Summary here." in html
