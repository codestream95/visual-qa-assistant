import os
import asyncio
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from qa_engine import QAEngine

app = FastAPI(title="Visual QA Assistant API")

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

qa_engine = QAEngine()

@app.post("/api/compare")
async def compare_designs(
    ref_url: Optional[str] = Form(None),
    cand_url: Optional[str] = Form(None),
    ref_image: Optional[UploadFile] = File(None),
    cand_image: Optional[UploadFile] = File(None),
):
    ref_input = None
    cand_input = None

    # Handle Reference
    if ref_url:
        ref_input = ref_url # QAEngine will handle downloading if it's a URL
    elif ref_image:
        ref_input = await ref_image.read() # Read into memory
    else:
        raise HTTPException(status_code=400, detail="Reference URL or Image is required.")

    # Handle Candidate
    if cand_url:
        cand_input = cand_url
    elif cand_image:
        cand_input = await cand_image.read() # Read into memory
    else:
        raise HTTPException(status_code=400, detail="Candidate URL or Image is required.")

    try:
        # Run comparison in memory
        result = await qa_engine.compare(ref_input, cand_input)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
