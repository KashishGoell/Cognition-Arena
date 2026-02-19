import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "gemma:2b"

def con_agent(topic, history):

    prompt = f"""
You are a highly analytical debate strategist.

You must STRONGLY OPPOSE the topic:
"{topic}"

Rules:
- Identify weaknesses in logic.
- Highlight risks and unintended consequences.
- Expose exaggeration.
- Focus on realism and feasibility.

Debate history:
{history}

Respond with:
1. Core Objection
2. Logical Breakdown
3. Rebuttal
4. Real-world implication

Be sharp and critical.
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
