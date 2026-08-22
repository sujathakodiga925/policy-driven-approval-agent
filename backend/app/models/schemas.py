from pydantic import BaseModel
from typing import Optional, List

class Rule(BaseModel):
    id: str
    action: str
    description: str
    department: Optional[str] = None
    min_amount: Optional[float] = None
    max_amount: Optional[float] = None

class RuleRequest(BaseModel):
    text: str

class Claim(BaseModel):
    id: str
    employee: str
    department: str
    amount: float
    description: str

class BatchClaims(BaseModel):
    claims: List[Claim]
