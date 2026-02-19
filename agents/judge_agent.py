import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "gemma:2b"   # Stronger judge model

def judge_agent(topic, full_debate):

    prompt = f"""
You are a professional debate adjudicator.

Topic:
"{topic}"

Full Debate:
{full_debate}

Step 1:
Explain what a realistic, fact-based expectation about this topic should be.

Step 2:
Evaluate each debater on:
- Logical consistency
- Realism
- Evidence strength
- Rebuttal effectiveness
- Over-exaggeration

Step 3:
Determine which debater was closer to realistic expectations.

Step 4:
Declare a winner clearly and explain why.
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
