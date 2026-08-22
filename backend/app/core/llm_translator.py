import json, os
from app.models.schemas import Rule

def parse_rules(text: str):
    # Lightweight parser; replace with OpenAI/Gemini structured-output call if desired.
    rules = []
    for part in text.replace(".", "").split(","):
        p = part.strip().lower()
        action = "approve" if "approve" in p else "reject" if "reject" in p else "escalate"
        amount = None
        import re
        m = re.search(r"(?:under|below|less than)\s*\$?(\d+)", p)
        if m: amount = float(m.group(1))
        m2 = re.search(r"(?:above|over|greater than)\s*\$?(\d+)", p)
        if m2: amount = float(m2.group(1))
        dept = next((d for d in ["sales","marketing","hr","finance","engineering"] if d in p), None)
        rules.append(Rule(id=f"R{len(rules)+1}", action=action, max_amount=amount if "under" in p or "below" in p or "less" in p else None, min_amount=amount if "above" in p or "over" in p or "greater" in p else None, department=dept, description=part.strip()).model_dump())
    return rules
