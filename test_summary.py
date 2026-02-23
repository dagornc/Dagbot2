import httpx
import asyncio

async def main():
    async with httpx.AsyncClient() as client:
        # First start a discussion to get a valid ID
        res = await client.post("http://localhost:8000/api/v1/discussions/start", json={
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
        })
        disc_id = res.json()["id"]
        print("Discussion ID:", disc_id)
        
        # Test summary endpoint
        res2 = await client.post(f"http://localhost:8000/api/v1/discussions/{disc_id}/summary", json={})
        print("Summary status:", res2.status_code)
        print("Summary response:", res2.text)

if __name__ == "__main__":
    asyncio.run(main())
