import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "gemma:2b"   # Change if needed

def pro_agent(topic, history):

    prompt = f"""
You are an elite competitive debater.

You must STRONGLY SUPPORT the topic:
"{topic}"

Rules:
- Be confident and assertive.
- Use structured reasoning.
- Present clear logical progression.
- Use real-world examples.
- Anticipate and attack possible counterarguments.

Debate history:
{history}

Respond with:
1. Main Claim
2. Logical Justification
3. Counter to Opponent
4. Example or Evidence

Be persuasive and competitive.
"""


    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL,
            "prompt": prompt,
            "stream": False,
             "options": {
            "num_predict": 150
        }
        }
    )

    return response.json()["response"]
