from agents.pro_agent import pro_agent
from agents.con_agent import con_agent
from agents.judge_agent import judge_agent
from debate.stats_tracker import update_stats

def run_debate(topic, rounds=2):

    history = ""
    debate_rounds = []

    for r in range(1, rounds + 1):

        pro_text = pro_agent(topic, history)
        history += f"\nRound {r} - PRO:\n{pro_text}\n"

        con_text = con_agent(topic, history)
        history += f"\nRound {r} - CON:\n{con_text}\n"

        debate_rounds.append({
            "round": r,
            "pro_text": pro_text,
            "con_text": con_text
        })

    judge_result = judge_agent(topic, history)

    # Extract winner from judge text
    if "Pro" in judge_result and "wins" in judge_result:
        winner = "Pro"
    elif "Con" in judge_result and "wins" in judge_result:
        winner = "Con"
    else:
        winner = "Pro" if "Pro" in judge_result else "Con"

    update_stats(winner)

    return {
        "topic": topic,
        "rounds": debate_rounds,
        "judge_result": judge_result,
        "winner": winner
    }
