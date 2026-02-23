import json
from datetime import datetime
from pydantic import BaseModel, Field

class ChatMessage(BaseModel):
    role: str
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)

msg = ChatMessage(role="assistant", content="hello")
try:
    print(json.dumps(msg.dict()))
except Exception as e:
    print("Error:", type(e), str(e))
