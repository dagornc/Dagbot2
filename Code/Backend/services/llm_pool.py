"""Service for managing a pool of LangChain LLM instances.

This module provides a singleton service to instantiate and cache LLM connections
across different providers (OpenRouter, NVIDIA, Ollama, vLLM).
"""

from typing import Any, Optional
from langchain_openai import ChatOpenAI
from models import LLMConfig
import os

class LLMPoolService:
    """Manages the creation and caching of LLM model instances.

    This service ensures that connections to LLM providers are reused when
    configurations (model, provider, temperature) match.
    """
    def __init__(self):
        self._models: dict[str, ChatOpenAI] = {}
        self.default_api_key = os.getenv("OPENROUTER_API_KEY")
        self.default_base_url = "https://openrouter.ai/api/v1"

    def get_model(self, config: LLMConfig) -> ChatOpenAI:
        """
        Returns a LangChain ChatOpenAI instance based on the provided configuration.
        Caches instances by model_name and provider for reuse.
        """
        cache_key = f"{config.provider}:{config.model_name}:{config.temperature}"
        
        if cache_key not in self._models:
            provider_upper = config.provider.upper()
            is_open_router = provider_upper == "OPENROUTER"
            is_nvidia = provider_upper == "NVIDIA"
            is_ollama = provider_upper == "OLLAMA"
            is_vllm = provider_upper == "VLLM"
            
            if is_open_router:
                base_url = "https://openrouter.ai/api/v1"
                api_key = os.getenv("OPENROUTER_API_KEY")
                provider_name = "OPENROUTER"
            elif is_nvidia:
                base_url = "https://integrate.api.nvidia.com/v1"
                api_key = os.getenv("NVIDIA_API_KEY")
                provider_name = "NVIDIA"
            elif is_ollama:
                base_url = config.base_url or "http://127.0.0.1:11434/v1"
                api_key = "ollama"
                provider_name = "OLLAMA"
            elif is_vllm:
                base_url = config.base_url or "http://127.0.0.1:8000/v1"
                api_key = "vllm"
                provider_name = "VLLM"
            else:
                base_url = None
                api_key = os.getenv("OPENAI_API_KEY")
                provider_name = "OPENAI"
            
            if not api_key:
                raise ValueError(f"API key for {provider_name} not found in environment variables.")

            self._models[cache_key] = ChatOpenAI(
                model=config.model_name,
                temperature=config.temperature,
                openai_api_key=api_key,
                base_url=base_url,
                max_tokens=config.max_tokens or 1000,
                model_kwargs={},
                top_p=config.top_p,
                default_headers={
                    "HTTP-Referer": "https://github.com/DagBot2/Arena",
                    "X-Title": "DagBot2 Arena"
                } if is_open_router else None
            )
            
        return self._models[cache_key]

# Singleton instance
llm_pool = LLMPoolService()

def get_llm_pool() -> LLMPoolService:
    return llm_pool
