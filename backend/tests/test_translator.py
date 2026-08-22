from app.core.llm_translator import parse_rules

def test_parse():
    r=parse_rules("auto-approve expenses under $500 for Sales")
    assert r[0]["action"]=="approve"
    assert r[0]["max_amount"]==500
