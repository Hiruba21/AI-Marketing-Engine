from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, Dict
from database import get_db, Brand, AdVariant
from ai_helper import call_claude, build_brand_context
import json

router = APIRouter(prefix="/api/ads", tags=["ads"])


class AdGenRequest(BaseModel):
    brand_id: int
    product: str
    audience: str
    platform: str
    goal: str


class StatusUpdate(BaseModel):
    variant_id: int
    status: str  # Testing | Winner | Rejected


@router.get("/")
def list_ads(db: Session = Depends(get_db)):
    """List all generated ad variants"""
    return db.query(AdVariant).order_by(AdVariant.id.desc()).limit(20).all()


@router.post("/generate")
def generate_ads(req: AdGenRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == req.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    brand_ctx = build_brand_context(brand)

    system = f"""You are a world-class performance marketing copywriter.
{brand_ctx}
Return ONLY valid JSON."""

    prompt = f"""Create 5 high-converting ad copy variants for:
Product/Service: {req.product}
Target Audience: {req.audience}
Platform: {req.platform}
Campaign Goal: {req.goal}

Each variant must have a different persuasion angle. Return JSON:
{{
  "variants": [
    {{
      "id": 1,
      "tone_label": "Emotional",
      "headline": "...",
      "body": "...",
      "cta": "...",
      "platform_specific_notes": "...",
      "predicted_performance": "High/Medium/Low",
      "reasoning": "One sentence why this works"
    }},
    {{
      "id": 2,
      "tone_label": "Logical",
      "headline": "...",
      "body": "...",
      "cta": "...",
      "platform_specific_notes": "...",
      "predicted_performance": "High/Medium/Low",
      "reasoning": "One sentence why this works"
    }},
    {{
      "id": 3,
      "tone_label": "Urgency",
      "headline": "...",
      "body": "...",
      "cta": "...",
      "platform_specific_notes": "...",
      "predicted_performance": "High/Medium/Low",
      "reasoning": "One sentence why this works"
    }},
    {{
      "id": 4,
      "tone_label": "Social Proof",
      "headline": "...",
      "body": "...",
      "cta": "...",
      "platform_specific_notes": "...",
      "predicted_performance": "High/Medium/Low",
      "reasoning": "One sentence why this works"
    }},
    {{
      "id": 5,
      "tone_label": "Curiosity",
      "headline": "...",
      "body": "...",
      "cta": "...",
      "platform_specific_notes": "...",
      "predicted_performance": "High/Medium/Low",
      "reasoning": "One sentence why this works"
    }}
  ],
  "recommended_variant_id": <1-5>,
  "recommendation_reasoning": "One sentence explaining why this variant is the top pick for {req.platform}",
  "platform_best_practices": ["tip 1", "tip 2", "tip 3"]
}}"""

    result = call_claude(system, prompt, max_tokens=4000, prompt_type="ads")
    try:
        cleaned = result.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        content_data = json.loads(cleaned)
    except Exception:
        content_data = {"raw": result}

    # Save to DB
    ad_entry = AdVariant(
        brand_id=req.brand_id,
        product=req.product,
        audience=req.audience,
        platform=req.platform,
        goal=req.goal,
        variants=content_data,
        status={},
    )
    db.add(ad_entry)
    db.commit()
    db.refresh(ad_entry)

    return {"id": ad_entry.id, **content_data}


@router.post("/status")
def update_ad_status(update: StatusUpdate, db: Session = Depends(get_db)):
    """Update status of an ad variant"""
    ad = db.query(AdVariant).filter(AdVariant.id == update.variant_id).first()
    if not ad:
        raise HTTPException(status_code=404, detail="Ad variant not found")
    status = ad.status or {}
    status[str(update.variant_id)] = update.status
    ad.status = status
    db.commit()
    return {"status": "updated", "statuses": status}


@router.get("/history/{brand_id}")
def get_history(brand_id: int, db: Session = Depends(get_db)):
    """Get ad history for a specific brand"""
    return db.query(AdVariant).filter(AdVariant.brand_id == brand_id).order_by(AdVariant.id.desc()).limit(10).all()


@router.get("/{ad_id}")
def get_ad(ad_id: int, db: Session = Depends(get_db)):
    """Get a specific ad variant"""
    ad = db.query(AdVariant).filter(AdVariant.id == ad_id).first()
    if not ad:
        raise HTTPException(status_code=404, detail="Ad variant not found")
    return ad

