import json
import os

FILE = "debate_stats.json"

def load_stats():
    if not os.path.exists(FILE):
        return {"Pro": 0, "Con": 0}
    with open(FILE, "r") as f:
        return json.load(f)

def update_stats(winner):
    stats = load_stats()
    stats[winner] += 1
    with open(FILE, "w") as f:
        json.dump(stats, f, indent=4)

def get_stats():
    return load_stats()
