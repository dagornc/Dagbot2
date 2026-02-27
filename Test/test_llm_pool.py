import sys
from pathlib import Path

# Add Backend to path so we can import models and services
backend_path = Path(__file__).parent.parent / "Code" / "Backend"
sys.path.append(str(backend_path))

import pytest
from unittest.mock import patch
from models import LLMConfig
from services.llm_pool import get_llm_pool

@pytest.fixture
def mock_env_vars():
    with patch("services.llm_strategies.os.getenv") as mock_getenv:
        mock_getenv.return_value = "fake_api_key_123"
        yield mock_getenv

def test_llm_pool_is_singleton():
    """Verify that get_llm_pool returns the same instance (Singleton)."""
    pool1 = get_llm_pool()
    pool2 = get_llm_pool()
    assert pool1 is pool2

def test_get_model_caches_instance(mock_env_vars):
    """Verify that the pool caches LLM instances with the same config."""
    pool = get_llm_pool()
    pool._models.clear() # Clear cache for test purity
    
    config = LLMConfig(provider="OPENROUTER", model_name="google/test-model", temperature=0.7)
    
    # First call
    model1 = pool.get_model(config)
    assert model1 is not None
    assert model1.model_name == "google/test-model"
    
    # Second call
    model2 = pool.get_model(config)
    
    # Must be the exact same instance from cache
    assert model1 is model2
    
def test_get_model_different_temperature_creates_new(mock_env_vars):
    """Verify that a different temperature creates a different instance."""
    pool = get_llm_pool()
    pool._models.clear()
    
    config1 = LLMConfig(provider="OPENROUTER", model_name="google/test-model", temperature=0.7)
    config2 = LLMConfig(provider="OPENROUTER", model_name="google/test-model", temperature=0.9)
    
    model1 = pool.get_model(config1)
    model2 = pool.get_model(config2)
    
    # Should be different instances since temp differs
    assert model1 is not model2
