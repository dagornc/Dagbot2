from fastapi.testclient import TestClient
from Code.Backend.main import app
import json

client = TestClient(app)

payload = {
    "title": "Test",
    "primer": "Test primer",
    "personas": [
        {
            "id": "1",
            "name": "Test Persona",
            "role": "Tester",
            "description": "Testing",
            "llm_config": {
                "provider": "OPENROUTER",
                "model_name": "google/gemini-2.0-flash-001"
            }
        }
    ]
}

response = client.post("/api/v1/discussions/start", json=payload)
print(response.status_code)
print(response.text)
