from fastapi import APIRouter
from app.models.schemas import BatchClaims
from app.engine.evaluator import evaluate_claims
from app.core.config import load_rules

router = APIRouter(prefix="/api/claims", tags=["claims"])

@router.post("/evaluate")
def evaluate(data: BatchClaims):
    rules = load_rules()
    return {"results": evaluate_claims(data.claims, rules)}
