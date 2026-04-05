from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db, Brand, GeneratedContent
from ai_helper import call_claude, build_brand_context
import json

router = APIRouter(prefix="/api/content", tags=["content"])


class ContentGenRequest(BaseModel):
    brand_id: int
    topic: str


class RefineRequest(BaseModel):
    content: str
    instruction: str
    brand_id: Optional[int] = None


@router.get("/")
def list_content(db: Session = Depends(get_db)):
    """List all generated content"""
    return db.query(GeneratedContent).order_by(GeneratedContent.created_at.desc()).limit(20).all()


@router.post("/generate")
def generate_content(req: ContentGenRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == req.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    brand_ctx = build_brand_context(brand)

    system = f"""You are an elite marketing content strategist and copywriter.
{brand_ctx}
You MUST enforce the brand tone and keywords in every piece of content you create.
Return ONLY valid JSON, no markdown fences."""

    prompt = f"""Generate comprehensive marketing content for this topic: "{req.topic}"

Return a JSON object with exactly these keys:
{{
  "linkedin": [
    {{"type": "Thought Leadership", "content": "...", "tone_label": "..."}},
    {{"type": "Story-Based", "content": "...", "tone_label": "..."}},
    {{"type": "Direct CTA", "content": "...", "tone_label": "..."}}
  ],
  "instagram": {{
    "with_emojis": {{"caption": "...", "hashtags": ["...", "..."]}},
    "without_emojis": {{"caption": "...", "hashtags": ["...", "..."]}}
  }},
  "twitter": [
    {{"angle": "Stat", "content": "..."}},
    {{"angle": "Question", "content": "..."}},
    {{"angle": "Hot Take", "content": "..."}},
    {{"angle": "Tip", "content": "..."}},
    {{"angle": "Announcement", "content": "..."}}
  ],
  "video_scripts": [
    {{"duration": "30-second", "hook": "...", "body": "...", "cta": "..."}},
    {{"duration": "60-second", "hook": "...", "body": "...", "cta": "..."}}
  ],
  "email": {{
    "subject_line": "...",
    "body": "...",
    "cta": "..."
  }},
  "blog_outline": {{
    "h1": "...",
    "suggested_word_count": 1500,
    "sections": [
      {{"h2": "...", "key_points": ["...", "..."], "word_count": 300}},
      {{"h2": "...", "key_points": ["...", "..."], "word_count": 300}},
      {{"h2": "...", "key_points": ["...", "..."], "word_count": 300}},
      {{"h2": "...", "key_points": ["...", "..."], "word_count": 300}}
    ]
  }},
  "google_ads": [
    {{"headline1": "...", "headline2": "...", "headline3": "...", "description": "..."}},
    {{"headline1": "...", "headline2": "...", "headline3": "...", "description": "..."}},
    {{"headline1": "...", "headline2": "...", "headline3": "...", "description": "..."}}
  ],
  "seo": {{
    "meta_title": "...",
    "meta_description": "..."
  }},
  "tone_consistency_score": <1-100>,
  "tone_consistency_notes": "Brief note on how well all content aligns with the brand tone"
}}

All content must reflect these brand tones: {", ".join(brand.brand_tones or [])}.
Include keywords: {brand.keywords_include}.
Never use: {brand.keywords_avoid}."""

    result = call_claude(system, prompt, max_tokens=8000, prompt_type="content")
    try:
        cleaned = result.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        content_data = json.loads(cleaned)
    except Exception:
        content_data = {"raw": result}

    entry = GeneratedContent(
        brand_id=req.brand_id,
        topic=req.topic,
        content_type="full",
        content_data=content_data,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)

    return {"id": entry.id, "topic": req.topic, "content": content_data}


@router.post("/regenerate")
def regenerate_piece(req: dict, db: Session = Depends(get_db)):
    brand_id = req.get("brand_id")
    content_type = req.get("content_type")
    topic = req.get("topic")
    current_content = req.get("current_content", "")

    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    brand_ctx = build_brand_context(brand) if brand else ""

    system = f"""You are an elite marketing copywriter.
{brand_ctx}
Return ONLY the regenerated content as a JSON object."""

    prompt = f"""Regenerate this {content_type} content about "{topic}". Make it fresh and different from the current version.

Current version: {current_content}

Return JSON with the same structure as the original."""

    result = call_claude(system, prompt, max_tokens=2000)
    try:
        cleaned = result.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        return json.loads(cleaned)
    except Exception:
        return {"content": result}


@router.post("/refine")
def refine_content(req: RefineRequest, db: Session = Depends(get_db)):
    brand = None
    if req.brand_id:
        brand = db.query(Brand).filter(Brand.id == req.brand_id).first()
    brand_ctx = build_brand_context(brand) if brand else ""

    system = f"""You are a marketing copywriter refining content.
{brand_ctx}
Apply the user's instruction and return only the refined content text."""

    prompt = f"""Original content:
{req.content}

User instruction: {req.instruction}

Return only the refined content, no explanations."""

    result = call_claude(system, prompt, max_tokens=1000, prompt_type="content")
    return {"refined": result}


@router.get("/history/{brand_id}")
def get_history(brand_id: int, db: Session = Depends(get_db)):
    entries = db.query(GeneratedContent).filter(
        GeneratedContent.brand_id == brand_id
    ).order_by(GeneratedContent.created_at.desc()).limit(20).all()
    return entries
