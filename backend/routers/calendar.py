from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db, Brand, CalendarEntry
from ai_helper import call_claude, build_brand_context
import json

router = APIRouter(prefix="/api/calendar", tags=["calendar"])


class CalendarEntryCreate(BaseModel):
    brand_id: int
    title: str
    content_type: str
    platform: str
    publish_date: str
    status: str = "Draft"
    content_snippet: Optional[str] = ""


class CompetitorRequest(BaseModel):
    brand_id: int
    competitor_post: str
    competitor_platform: str


@router.get("/")
def list_calendar(db: Session = Depends(get_db)):
    """List recent calendar entries"""
    return []


@router.post("/entries")
def create_entry(data: CalendarEntryCreate, db: Session = Depends(get_db)):
    entry = CalendarEntry(**data.model_dump())
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("/entries/{brand_id}")
def get_entries(brand_id: int, db: Session = Depends(get_db)):
    return db.query(CalendarEntry).filter(CalendarEntry.brand_id == brand_id).all()


@router.put("/entries/{entry_id}")
def update_entry(entry_id: int, data: dict, db: Session = Depends(get_db)):
    entry = db.query(CalendarEntry).filter(CalendarEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Not found")
    for k, v in data.items():
        if hasattr(entry, k):
            setattr(entry, k, v)
    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/entries/{entry_id}")
def delete_entry(entry_id: int, db: Session = Depends(get_db)):
    entry = db.query(CalendarEntry).filter(CalendarEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(entry)
    db.commit()
    return {"status": "deleted"}


@router.post("/{brand_id}/schedule-suggest")
def suggest_schedule(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    platforms = ", ".join(brand.platforms or [])
    system = "You are a social media scheduling expert. Return ONLY valid JSON."
    prompt = f"""Suggest an optimal posting schedule for a {brand.campaign_duration} campaign for {brand.brand_name}.
Platforms: {platforms}
Campaign Goal: {brand.campaign_goal}

Return JSON:
{{
  "schedule_recommendations": [
    {{"platform": "LinkedIn", "optimal_days": ["Tuesday", "Wednesday", "Thursday"], "optimal_times": ["8:00 AM", "12:00 PM"], "frequency": "3x per week", "reasoning": "..."}},
    {{"platform": "Instagram", "optimal_days": ["Monday", "Wednesday", "Friday", "Sunday"], "optimal_times": ["9:00 AM", "6:00 PM"], "frequency": "4x per week", "reasoning": "..."}},
    {{"platform": "Twitter", "optimal_days": ["Mon", "Tue", "Wed", "Thu", "Fri"], "optimal_times": ["8:00 AM", "12:00 PM", "5:00 PM"], "frequency": "Daily", "reasoning": "..."}}
  ],
  "content_mix_recommendation": {{
    "educational": "40%",
    "promotional": "30%",
    "engagement": "20%",
    "user_generated": "10%"
  }},
  "gap_alerts": ["Consider scheduling content for Week 3 on LinkedIn", "Email cadence is missing"]
}}"""
    result = call_claude(system, prompt, max_tokens=2000, prompt_type="content")
    try:
        cleaned = result.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        return json.loads(cleaned)
    except Exception:
        return {"raw": result}


@router.post("/competitor-analysis")
def competitor_analysis(req: CompetitorRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == req.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    brand_ctx = build_brand_context(brand)
    system = f"""You are a competitive intelligence specialist and marketing strategist.
{brand_ctx}
Return ONLY valid JSON."""

    prompt = f"""Analyse this competitor's {req.competitor_platform} post and create a counter-strategy for {brand.brand_name}:

COMPETITOR POST:
{req.competitor_post}

Return JSON:
{{
  "competitor_analysis": {{
    "tone": "...",
    "key_message": "...",
    "target_emotion": "...",
    "strengths": ["strength 1", "strength 2"],
    "weaknesses": ["weakness 1", "weakness 2"],
    "engagement_hooks": ["hook 1", "hook 2"]
  }},
  "counter_strategy": {{
    "approach": "...",
    "key_differentiator": "...",
    "suggested_angle": "..."
  }},
  "counter_posts": [
    {{"platform": "{req.competitor_platform}", "content": "...", "strategy": "Direct counter"}},
    {{"platform": "{req.competitor_platform}", "content": "...", "strategy": "Reframe narrative"}},
    {{"platform": "{req.competitor_platform}", "content": "...", "strategy": "Value amplification"}}
  ],
  "tone_consistency_score": <1-100>,
  "brand_alignment_notes": "How well the counter content aligns with {brand.brand_name}'s brand tone"
}}"""

    result = call_claude(system, prompt, max_tokens=3000, prompt_type="content")
    try:
        cleaned = result.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        return json.loads(cleaned)
    except Exception:
        return {"raw": result}
