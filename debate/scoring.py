def score_response(text):

    logic_words = ["because", "therefore", "however", "thus", "although"]
    evidence_words = ["study", "research", "data", "example", "evidence"]

    logic_score = sum(text.lower().count(word) for word in logic_words)
    evidence_score = sum(text.lower().count(word) for word in evidence_words)
    length_score = len(text.split()) / 40

    total_score = logic_score * 2 + evidence_score * 2 + length_score

    return round(total_score, 2)
