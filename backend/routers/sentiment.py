from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db, Brand
from ai_helper import call_claude, build_brand_context
import json

router = APIRouter(prefix="/api/sentiment", tags=["sentiment"])


class SentimentRequest(BaseModel):
    brand_id: int
    content: str  # CSV text or pasted comments
    source_type: str  # reviews | survey | social_media


@router.get("/")
def list_sentiment(db: Session = Depends(get_db)):
    """List recent sentiment analyses"""
    return []


@router.post("/analyse")
def analyse_sentiment(req: SentimentRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == req.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    brand_ctx = build_brand_context(brand)

    system = f"""You are a marketing intelligence analyst specialising in customer sentiment analysis.
{brand_ctx}
Return ONLY valid JSON."""

    prompt = f"""Analyse the following {req.source_type} data for {brand.brand_name}:

---
{req.content[:5000]}
---

Return a comprehensive sentiment analysis as JSON:
{{
  "sentiment_scores": {{
    "positive": <0-100>,
    "neutral": <0-100>,
    "negative": <0-100>,
    "trend": "improving|stable|declining",
    "overall_score": <1-10>,
    "nps_estimate": <-100 to 100>
  }},
  "positive_themes": [
    {{"theme": "Theme name", "count": 12, "example_quote": "...", "sentiment_intensity": "high|medium|low"}},
    {{"theme": "Theme name", "count": 8, "example_quote": "...", "sentiment_intensity": "high|medium|low"}},
    {{"theme": "Theme name", "count": 6, "example_quote": "...", "sentiment_intensity": "high|medium|low"}},
    {{"theme": "Theme name", "count": 5, "example_quote": "...", "sentiment_intensity": "high|medium|low"}},
    {{"theme": "Theme name", "count": 3, "example_quote": "...", "sentiment_intensity": "high|medium|low"}}
  ],
  "negative_themes": [
    {{"theme": "Theme name", "count": 9, "example_quote": "...", "sentiment_intensity": "high|medium|low"}},
    {{"theme": "Theme name", "count": 7, "example_quote": "...", "sentiment_intensity": "high|medium|low"}},
    {{"theme": "Theme name", "count": 5, "example_quote": "...", "sentiment_intensity": "high|medium|low"}},
    {{"theme": "Theme name", "count": 4, "example_quote": "...", "sentiment_intensity": "high|medium|low"}},
    {{"theme": "Theme name", "count": 2, "example_quote": "...", "sentiment_intensity": "high|medium|low"}}
  ],
  "high_impact_comments": [
    {{"comment": "...", "sentiment": "positive|negative", "emotion": "joy|anger|surprise|sadness|fear|trust", "impact_score": <1-10>}},
    {{"comment": "...", "sentiment": "positive|negative", "emotion": "...", "impact_score": <1-10>}},
    {{"comment": "...", "sentiment": "positive|negative", "emotion": "...", "impact_score": <1-10>}}
  ],
  "word_cloud": [
    {{"word": "amazing", "frequency": 23}},
    {{"word": "slow", "frequency": 18}},
    {{"word": "love", "frequency": 15}},
    {{"word": "expensive", "frequency": 12}},
    {{"word": "helpful", "frequency": 11}},
    {{"word": "broken", "frequency": 9}},
    {{"word": "fast", "frequency": 8}},
    {{"word": "quality", "frequency": 7}},
    {{"word": "support", "frequency": 6}},
    {{"word": "value", "frequency": 5}},
    {{"word": "recommend", "frequency": 5}},
    {{"word": "issue", "frequency": 4}},
    {{"word": "great", "frequency": 4}},
    {{"word": "poor", "frequency": 3}},
    {{"word": "excellent", "frequency": 3}}
  ],
  "campaign_angles": [
    {{"angle": "Campaign angle title", "description": "...", "based_on": "positive|negative", "priority": "high|medium|low"}},
    {{"angle": "Campaign angle title", "description": "...", "based_on": "positive|negative", "priority": "high|medium|low"}},
    {{"angle": "Campaign angle title", "description": "...", "based_on": "positive|negative", "priority": "high|medium|low"}}
  ],
  "voice_of_customer": "One paragraph written as if directly from the customer perspective, suitable for use in marketing materials. Should capture their authentic language and emotions."
}}"""

    result = call_claude(system, prompt, max_tokens=4000, prompt_type="sentiment")
    try:
        cleaned = result.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        return json.loads(cleaned)
    except Exception:
        return {"raw": result}
