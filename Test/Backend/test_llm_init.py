import sys
import os
from pathlib import Path
from dotenv import load_dotenv

# Ensure we can import from the current directory
sys.path.append(str(Path(__file__).parent))

from services.llm_pool import llm_pool
from models import LLMConfig

def test_llm_init():
    print("--- Starting LLM Initialization Test ---")
    
    # Load dotenv explicitly as main.py would
    load_dotenv()
    
    api_key = os.getenv("OPENROUTER_API_KEY")
    if api_key:
        print(f"✅ OPENROUTER_API_KEY found (length: {len(api_key)})")
    else:
        print("❌ OPENROUTER_API_KEY not found in environment!")

    configs = [
        LLMConfig(provider="OPENROUTER", model_name="google/gemini-2.0-flash-exp:free", temperature=0.7),
        LLMConfig(provider="OPENAI", model_name="gpt-3.5-turbo", temperature=0.5),
        LLMConfig(provider="NVIDIA", model_name="z-ai/glm5", temperature=0.5)
    ]

    for config in configs:
        print(f"\nTesting provider: {config.provider}, model: {config.model_name}")
        try:
            model = llm_pool.get_model(config)
            print(f"✅ Successfully instantiated {model.__class__.__name__}")
            print(f"   Model: {model.model_name}")
            # We don't invoke it here to avoid costs/network issues in test, 
            # just verifying instantiation and config propagation.
        except Exception as e:
            print(f"❌ Failed to instantiate: {str(e)}")

if __name__ == "__main__":
    test_llm_init()
