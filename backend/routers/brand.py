from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from database import get_db, Brand
from ai_helper import call_claude
import json

router = APIRouter(prefix="/api/brand", tags=["brand"])


class BrandCreate(BaseModel):
    brand_name: str
    industry: str
    target_audience: str
    brand_tones: List[str]
    keywords_include: str
    keywords_avoid: str
    campaign_name: str
    campaign_goal: str
    campaign_duration: str
    platforms: List[str]


@router.post("/")
def create_brand(data: BrandCreate, db: Session = Depends(get_db)):
    brand = Brand(**data.model_dump())
    db.add(brand)
    db.commit()
    db.refresh(brand)
    return brand


@router.put("/{brand_id}")
def update_brand(brand_id: int, data: BrandCreate, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    for k, v in data.model_dump().items():
        setattr(brand, k, v)
    db.commit()
    db.refresh(brand)
    return brand


@router.get("/")
def list_brands(db: Session = Depends(get_db)):
    return db.query(Brand).all()


@router.get("/{brand_id}")
def get_brand(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    return brand


@router.delete("/{brand_id}")
def delete_brand(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    db.delete(brand)
    db.commit()
    return {"message": "Brand deleted successfully", "id": brand_id}


@router.post("/{brand_id}/validate")
def validate_campaign(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    tones = ", ".join(brand.brand_tones or [])
    platforms = ", ".join(brand.platforms or [])

    prompt = f"""You are a senior marketing strategist. Analyse this campaign setup and provide validation feedback.

Brand: {brand.brand_name}
Industry: {brand.industry}
Tones: {tones}
Campaign Goal: {brand.campaign_goal}
Platforms: {platforms}
Target Audience: {brand.target_audience}

Respond ONLY with a JSON object:
{{
  "overall_score": <1-10>,
  "tone_platform_fit": [
    {{"platform": "LinkedIn", "tone": "Playful", "warning": "Playful tone may underperform on LinkedIn — consider adding Professional", "severity": "warning"}},
    ...
  ],
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"],
  "goal_alignment": "Brief assessment of whether tone matches campaign goal",
  "audience_fit": "Brief assessment of whether tone matches target audience"
}}"""

    result = call_claude(
        "You are a marketing strategy validator. Return only valid JSON.",
        prompt,
        prompt_type="validation"
    )
    try:
        cleaned = result.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        return json.loads(cleaned)
    except Exception:
        return {"raw": result}
