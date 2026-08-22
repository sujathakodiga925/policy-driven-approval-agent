# Policy-Driven Approval Agent

A compact FastAPI backend for configurable business-rule evaluation.

## Run
```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## API
- `POST /api/rules/parse` — converts plain-English rules into JSON and saves them.
- `POST /api/claims/evaluate` — evaluates a batch of claims against the saved rules.

Example rule text:
`Auto-approve expenses under $500 for Sales, escalate expenses above $2000`

Example claim request:
```json
{"claims":[{"id":"C1","employee":"Asha","department":"Sales","amount":300,"description":"Client lunch"}]}
```

For production, replace the lightweight parser in `app/core/llm_translator.py` with an LLM structured-output call. Non-technical users can edit rules by sending new text to `/api/rules/parse`; no Python logic needs to change.
