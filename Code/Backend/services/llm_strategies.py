"""Strategy pattern implementations for different LLM providers."""

from typing import Any, Dict, Protocol
import os
from langchain_openai import ChatOpenAI
from models import LLMConfig


class LLMProviderStrategy(Protocol):
    """Abstract interface for LLM provider strategies."""

    def get_model(self, config: LLMConfig) -> ChatOpenAI:
        """Returns an instantiated ChatOpenAI connection for the specific provider."""
        ...

    def get_available_models(self) -> list[Dict[str, Any]]:
        """Returns a list of available models for this provider."""
        ...


class OpenRouterStrategy:
    """Strategy for OpenRouter API."""

    def get_model(self, config: LLMConfig) -> ChatOpenAI:
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            raise ValueError(
                "API key for OPENROUTER not found in environment variables."
            )
        return ChatOpenAI(
            model=config.model_name,  # type: ignore
            temperature=config.temperature,
            openai_api_key=api_key,  # type: ignore
            base_url="https://openrouter.ai/api/v1",
            max_tokens=config.max_tokens or 1000,
            model_kwargs={},
            top_p=config.top_p,
            default_headers={
                "HTTP-Referer": "https://github.com/DagBot2/Arena",
                "X-Title": "DagBot2 Arena",
            },
        )

    def get_available_models(self) -> list[Dict[str, Any]]:
        return [
            {
                "id": "google/gemini-2.0-flash-exp:free",
                "name": "Gemini 2.0 Flash Exp (Free)",
            },
            {"id": "google/gemini-2.0-flash-001", "name": "Gemini 2.0 Flash"},
            {"id": "anthropic/claude-3-5-sonnet", "name": "Claude 3.5 Sonnet"},
            {"id": "anthropic/claude-3-7-sonnet", "name": "Claude 3.7 Sonnet"},
            {"id": "meta-llama/llama-3.1-405b", "name": "Llama 3.1 405B"},
        ]


class NvidiaStrategy:
    """Strategy for NVIDIA NIM APIs."""

    def get_model(self, config: LLMConfig) -> ChatOpenAI:
        api_key = os.getenv("NVIDIA_API_KEY")
        if not api_key:
            raise ValueError("API key for NVIDIA not found in environment variables.")
        return ChatOpenAI(
            model=config.model_name,  # type: ignore
            temperature=config.temperature,
            openai_api_key=api_key,  # type: ignore
            base_url="https://integrate.api.nvidia.com/v1",
            max_tokens=config.max_tokens or 1000,
            model_kwargs={},
            top_p=config.top_p,
        )

    def get_available_models(self) -> list[Dict[str, Any]]:
        return [{"id": "meta/llama-3.1-70b-instruct", "name": "Llama 3.1 70B (Nvidia)"}]


class OllamaStrategy:
    """Strategy for local Ollama instances."""

    def get_model(self, config: LLMConfig) -> ChatOpenAI:
        base_url = config.base_url or "http://127.0.0.1:11434/v1"
        return ChatOpenAI(
            model=config.model_name,  # type: ignore
            temperature=config.temperature,
            openai_api_key="ollama",  # type: ignore
            base_url=base_url,
            max_tokens=config.max_tokens or 1000,
            model_kwargs={},
            top_p=config.top_p,
        )

    def get_available_models(self) -> list[Dict[str, Any]]:
        return [
            {"id": "llama3.2", "name": "Llama 3.2 (Local)"},
            {"id": "mistral", "name": "Mistral (Local)"},
            {"id": "qwen2.5", "name": "Qwen 2.5 (Local)"},
        ]


class VLLMStrategy:
    """Strategy for local vLLM instances."""

    def get_model(self, config: LLMConfig) -> ChatOpenAI:
        base_url = config.base_url or "http://127.0.0.1:8000/v1"
        return ChatOpenAI(
            model=config.model_name,  # type: ignore
            temperature=config.temperature,
            openai_api_key="vllm",  # type: ignore
            base_url=base_url,
            max_tokens=config.max_tokens or 1000,
            model_kwargs={},
            top_p=config.top_p,
        )

    def get_available_models(self) -> list[Dict[str, Any]]:
        return [{"id": "vllm-model", "name": "vLLM Active Model"}]


class OpenAIStrategy:
    """Strategy for Official OpenAI API."""

    def get_model(self, config: LLMConfig) -> ChatOpenAI:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("API key for OPENAI not found in environment variables.")
        return ChatOpenAI(
            model=config.model_name,  # type: ignore
            temperature=config.temperature,
            openai_api_key=api_key,  # type: ignore
            max_tokens=config.max_tokens or 1000,
            model_kwargs={},
            top_p=config.top_p,
        )

    def get_available_models(self) -> list[Dict[str, Any]]:
        return [
            {"id": "gpt-4o", "name": "GPT-4o"},
            {"id": "gpt-4o-mini", "name": "GPT-4o Mini"},
        ]


class LLMFactory:
    """Factory to get the correct LLM provider strategy."""

    @staticmethod
    def get_strategy(provider: str) -> LLMProviderStrategy:
        """Returns the appropriate strategy instance for the provider."""
        provider_upper = provider.upper()
        if provider_upper == "OPENROUTER":
            return OpenRouterStrategy()
        elif provider_upper == "NVIDIA":
            return NvidiaStrategy()
        elif provider_upper == "OLLAMA":
            return OllamaStrategy()
        elif provider_upper == "VLLM":
            return VLLMStrategy()
        else:
            return OpenAIStrategy()
