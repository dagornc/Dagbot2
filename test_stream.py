import requests
import json
import sseclient

base_url = "http://localhost:8000/api/v1"

# 1. Start discussion
res = requests.post(f"{base_url}/discussions/start", json={
    "title": "Test",
    "personas": [{
        "id": "1", "name": "Alice", "role": "Expert", "description": "Expert in testing.",
        "llm_config": {"provider": "OPENROUTER", "model_name": "google/gemini-2.0-flash-001"}
    }]
})
discussion = res.json()
disc_id = discussion["id"]
print("Discussion ID:", disc_id)

# 2. Start stream
res = requests.post(f"{base_url}/discussions/{disc_id}/step/stream", json={}, stream=True)
client = sseclient.SSEClient(res)
for event in client.events():
    print(f"Event: {event.event}, Data: {event.data}")

