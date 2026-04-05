from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db, Brand
from ai_helper import call_claude, build_brand_context
import json

router = APIRouter(prefix="/api/repurpose", tags=["repurpose"])


class RepurposeRequest(BaseModel):
    brand_id: int
    asset_name: str
    asset_type: str  # blog_post | podcast_transcript | webinar_transcript
    content: str


@router.get("/")
def list_repurposed(db: Session = Depends(get_db)):
    """List recent repurposed content"""
    return []


@router.post("/")
def repurpose_content(req: RepurposeRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == req.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    brand_ctx = build_brand_context(brand)

    system = f"""You are a master content repurposing strategist.
{brand_ctx}
Attribution note for every piece: "Based on [{req.asset_name}]"
Return ONLY valid JSON."""

    prompt = f"""Analyse and repurpose this {req.asset_type} content titled "{req.asset_name}":

---
{req.content[:6000]}
---

Return a JSON object:
{{
  "insights": {{
    "top_5_key_insights": ["insight 1", "insight 2", "insight 3", "insight 4", "insight 5"],
    "most_quotable_lines": ["quote 1", "quote 2", "quote 3"],
    "main_argument_summary": "One paragraph summary of the main argument",
    "content_coverage_map": [
      {{"section": "Section/paragraph description", "usage_count": 3, "percentage": 45}},
      {{"section": "Section/paragraph description", "usage_count": 2, "percentage": 30}},
      {{"section": "Section/paragraph description", "usage_count": 1, "percentage": 25}}
    ]
  }},
  "attribution": "Based on [{req.asset_name}]",
  "generated_content": {{
    "linkedin": [
      {{"type": "Thought Leadership", "content": "... Based on [{req.asset_name}]"}},
      {{"type": "Story-Based", "content": "... Based on [{req.asset_name}]"}},
      {{"type": "Direct CTA", "content": "... Based on [{req.asset_name}]"}}
    ],
    "instagram": {{
      "with_emojis": {{"caption": "... Based on [{req.asset_name}]", "hashtags": ["tag1", "tag2"]}},
      "without_emojis": {{"caption": "... Based on [{req.asset_name}]", "hashtags": ["tag1", "tag2"]}}
    }},
    "twitter": [
      {{"angle": "Stat", "content": "..."}},
      {{"angle": "Question", "content": "..."}},
      {{"angle": "Hot Take", "content": "..."}},
      {{"angle": "Tip", "content": "..."}},
      {{"angle": "Announcement", "content": "..."}}
    ],
    "email": {{
      "subject_line": "...",
      "body": "...",
      "cta": "..."
    }},
    "video_scripts": [
      {{"duration": "30-second", "hook": "...", "body": "...", "cta": "..."}},
      {{"duration": "60-second", "hook": "...", "body": "...", "cta": "..."}}
    ],
    "blog_outline": {{
      "h1": "...",
      "suggested_word_count": 1500,
      "sections": [
        {{"h2": "...", "key_points": ["...", "..."], "word_count": 300}}
      ]
    }}
  }}
}}"""

    result = call_claude(system, prompt, max_tokens=8000, prompt_type="repurpose")
    try:
        cleaned = result.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        return json.loads(cleaned)
    except Exception:
        return {"raw": result}
