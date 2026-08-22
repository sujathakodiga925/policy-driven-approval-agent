import json, os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()
STORE = Path(__file__).resolve().parent.parent / "data" / "rules_store.json"

def load_rules():
    return json.loads(STORE.read_text())

def save_rules(rules):
    STORE.write_text(json.dumps(rules, indent=2))
