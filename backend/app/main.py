from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.claims import router as claims_router
from app.api.rules import router as rules_router

app = FastAPI(title="Policy-Driven Approval Agent")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(rules_router)
app.include_router(claims_router)

@app.get("/")
def root():
    return {"message":"Policy-Driven Approval Agent API"}
