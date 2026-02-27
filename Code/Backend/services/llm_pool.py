"""Service for managing a pool of LangChain LLM instances.

This module provides a singleton service to instantiate and cache LLM connections
across different providers (OpenRouter, NVIDIA, Ollama, vLLM) using the
Strategy Pattern.
"""

from langchain_openai import ChatOpenAI
from models import LLMConfig
from services.llm_strategies import LLMFactory


class LLMPoolService:
    """Manages the creation and caching of LLM model instances.

    This service ensures that connections to LLM providers are reused when
    configurations (model, provider, temperature) match.
    """

    def __init__(self) -> None:
        self._models: dict[str, ChatOpenAI] = {}

    def get_model(self, config: LLMConfig) -> ChatOpenAI:
        """
        Returns a LangChain ChatOpenAI instance based on the provided configuration.
        Caches instances by model_name, provider and temperature for reuse.
        """
        cache_key = f"{config.provider}:{config.model_name}:{config.temperature}"

        if cache_key not in self._models:
            strategy = LLMFactory.get_strategy(config.provider)
            model = strategy.get_model(config)

            # Résilience native via tenacity (recommence 3 fois en cas d'erreur réseau/timeout)
            model.max_retries = 3
            self._models[cache_key] = model

        return self._models[cache_key]


# Singleton instance
llm_pool = LLMPoolService()


def get_llm_pool() -> LLMPoolService:
    """Returns the singleton instance of LLMPoolService."""
    return llm_pool
