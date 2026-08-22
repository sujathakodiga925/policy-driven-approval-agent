def evaluate_claims(claims, rules):
    out = []
    for c in claims:
        matched = []
        for r in rules:
            if r.get("department") and r["department"].lower() != c.department.lower(): continue
            if r.get("min_amount") is not None and c.amount <= r["min_amount"]: continue
            if r.get("max_amount") is not None and c.amount >= r["max_amount"]: continue
            matched.append(r)
        rule = matched[0] if matched else {"id":"DEFAULT","action":"escalate","description":"No configured rule matched"}
        out.append({"claim_id": c.id, "decision": rule["action"], "rationale": rule["description"], "rule_id": rule["id"]})
    return out
