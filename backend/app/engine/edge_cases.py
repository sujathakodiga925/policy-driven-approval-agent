def choose_rule(matches):
    # Higher-priority rules should be ordered first in rules_store.json.
    return matches[0] if matches else None
