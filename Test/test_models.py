"""Unit tests for Pydantic models."""

import pytest
from pydantic import ValidationError


def test_start_discussion_request_defaults() -> None:
    """StartDiscussionRequest should have sensible defaults."""
    import sys
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).parent.parent / "Code" / "Backend"))
    from models import StartDiscussionRequest

    req = StartDiscussionRequest()
    assert req.title == "Sans titre"
    assert req.primer == ""
    assert req.personas == []


def test_rename_request_requires_title() -> None:
    """RenameRequest must have a non-empty title."""
    import sys
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).parent.parent / "Code" / "Backend"))
    from models import RenameRequest

    # Valid
    req = RenameRequest(title="New Title")
    assert req.title == "New Title"

    # Invalid — empty title
    with pytest.raises(ValidationError):
        RenameRequest(title="")


def test_intervene_request_requires_content() -> None:
    """InterveneRequest must have a non-empty content."""
    import sys
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).parent.parent / "Code" / "Backend"))
    from models import InterveneRequest

    req = InterveneRequest(content="Hello")
    assert req.content == "Hello"

    with pytest.raises(ValidationError):
        InterveneRequest(content="")


def test_step_request_defaults() -> None:
    """StepRequest should default to no persona and no orchestrator."""
    import sys
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).parent.parent / "Code" / "Backend"))
    from models import StepRequest

    req = StepRequest()
    assert req.persona_id is None
    assert req.use_orchestrator is False


def test_status_response() -> None:
    """StatusResponse should serialize correctly."""
    import sys
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).parent.parent / "Code" / "Backend"))
    from models import StatusResponse

    res = StatusResponse(id="abc", title="Test")
    assert res.status == "success"
    assert res.id == "abc"
    assert res.title == "Test"
