from app.engine.evaluator import evaluate_claims
from app.models.schemas import Claim

def test_approval():
    rules=[{"id":"R1","action":"approve","description":"under 500","department":"sales","max_amount":500}]
    result=evaluate_claims([Claim(id="1",employee="A",department="Sales",amount=300,description="x")],rules)
    assert result[0]["decision"]=="approve"
