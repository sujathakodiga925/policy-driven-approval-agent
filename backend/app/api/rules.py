from fastapi import APIRouter
from app.models.schemas import RuleRequest
from app.core.llm_translator import parse_rules
from app.core.config import save_rules

router = APIRouter(prefix="/api/rules", tags=["rules"])

@router.post("/parse")
def parse(data: RuleRequest):
    rules = parse_rules(data.text)
    save_rules(rules)
    return {"rules": rules}
