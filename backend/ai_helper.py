import anthropic
import os
from dotenv import load_dotenv
import json

# Load .env file explicitly
dotenv_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path)

API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
MODEL = "claude-sonnet-4-20250514"

# Debug: Check if API key is loaded
print(f"DEBUG: API_KEY loaded: {API_KEY[:30]}..." if API_KEY else "DEBUG: API_KEY is empty!")
print(f"DEBUG: API_KEY length: {len(API_KEY)}")
print(f"DEBUG: File path checked: {dotenv_path}")
print(f"DEBUG: File exists: {os.path.exists(dotenv_path)}")

# Check if API key is demo/invalid
IS_DEMO_MODE = API_KEY == "sk-ant-demo-key-for-testing" or not API_KEY or len(API_KEY) < 20

print(f"DEBUG: IS_DEMO_MODE = {IS_DEMO_MODE}")

try:
    client = anthropic.Anthropic(api_key=API_KEY) if not IS_DEMO_MODE else None
    if not IS_DEMO_MODE:
        print(f"DEBUG: Anthropic client initialized successfully")
except Exception as e:
    print(f"DEBUG: Error initializing Anthropic client: {str(e)}")
    client = None
    IS_DEMO_MODE = True


def build_brand_context(brand) -> str:
    if not brand:
        return ""
    tones = ", ".join(brand.brand_tones or [])
    platforms = ", ".join(brand.platforms or [])
    return f"""
BRAND CONTEXT (strictly follow these in ALL outputs):
- Brand: {brand.brand_name} | Industry: {brand.industry}
- Target Audience: {brand.target_audience}
- Brand Tones: {tones}
- Keywords to ALWAYS include: {brand.keywords_include}
- Words to ALWAYS avoid: {brand.keywords_avoid}
- Campaign: {brand.campaign_name} | Goal: {brand.campaign_goal}
- Platforms: {platforms}
"""


def get_demo_response(prompt_type: str, brand=None) -> str:
    """Generate demo/fallback responses when API key is invalid"""
    
    if prompt_type == "content":
        return json.dumps({
            "linkedin": [
                {"type": "Thought Leadership", "content": "[DEMO] Industry insights and analysis lorem ipsum dolor sit amet", "tone_label": "Professional"},
                {"type": "Story-Based", "content": "[DEMO] Customer success story: How this transformed our business", "tone_label": "Friendly"},
                {"type": "Direct CTA", "content": "[DEMO] Ready to transform? Join 1000+ companies using our solution", "tone_label": "Direct"}
            ],
            "instagram": {
                "with_emojis": {"caption": "[DEMO] 🚀 Amazing transformation story 💡 #Innovation", "hashtags": ["#Tech", "#Innovation"]},
                "without_emojis": {"caption": "[DEMO] Amazing transformation story. Check link in bio", "hashtags": ["#Tech", "#Innovation"]}
            },
            "twitter": [
                {"angle": "Stat", "content": "[DEMO] 87% of users report significant improvement in efficiency"},
                {"angle": "Question", "content": "[DEMO] What's your biggest challenge with current solutions?"},
                {"angle": "Hot Take", "content": "[DEMO] The future is AI-powered. Are you ready?"},
                {"angle": "Tip", "content": "[DEMO] Pro tip: Automation saves 10+ hours per week"},
                {"angle": "Announcement", "content": "[DEMO] Exciting new features coming to transform your workflow"}
            ],
            "email": {
                "subject_line": "[DEMO] Transform Your Business With AI",
                "body": "[DEMO] Discover how leading companies are using AI to streamline operations...",
                "cta": "Learn More"
            },
            "blog_outline": {
                "h1": "[DEMO] Complete Guide to Modern Solutions",
                "suggested_word_count": 1500,
                "sections": [
                    {"h2": "Introduction", "key_points": ["Overview", "Benefits"], "word_count": 300},
                    {"h2": "Key Strategies", "key_points": ["Strategy 1", "Strategy 2"], "word_count": 300}
                ]
            },
            "google_ads": [
                {"headline1": "[DEMO] Transform Your Business", "headline2": "AI Solutions", "headline3": "Enterprise Grade", "description": "[DEMO] Leading solution for modern teams"}
            ],
            "seo": {
                "meta_title": "[DEMO] Modern Solutions For Business Transformation",
                "meta_description": "[DEMO] Discover powerful solutions that help companies scale..."
            },
            "tone_consistency_score": 85,
            "tone_consistency_notes": "[DEMO] Add your API key for real Claude-powered content"
        })
    
    elif prompt_type == "ads":
        return json.dumps({
            "variants": [
                {"id": 1, "tone_label": "Emotional", "headline": "[DEMO] Stop struggling with manual processes", 
                 "body": "[DEMO] Your team deserves better tools", "cta": "Start Free", "platform_specific_notes": "Works well", 
                 "predicted_performance": "High", "reasoning": "Emotional appeal works"},
                {"id": 2, "tone_label": "Logical", "headline": "[DEMO] 40% ROI improvement proven", 
                 "body": "[DEMO] Data shows clear benefits", "cta": "See Results", "platform_specific_notes": "Metrics driven", 
                 "predicted_performance": "High", "reasoning": "Data resonates"},
                {"id": 3, "tone_label": "Urgency", "headline": "[DEMO] Limited time offer", 
                 "body": "[DEMO] Lock in early access today", "cta": "Claim Now", "platform_specific_notes": "Creates FOMO", 
                 "predicted_performance": "Medium", "reasoning": "Urgency works"},
                {"id": 4, "tone_label": "Social Proof", "headline": "[DEMO] 5000+ customers trust us", 
                 "body": "[DEMO] Leaders in the industry", "cta": "Join Them", "platform_specific_notes": "Trust factor", 
                 "predicted_performance": "High", "reasoning": "Social proof effective"},
                {"id": 5, "tone_label": "Curiosity", "headline": "[DEMO] The secret most miss", 
                 "body": "[DEMO] Here's what others overlook", "cta": "Discover", "platform_specific_notes": "Curiosity gap", 
                 "predicted_performance": "Medium", "reasoning": "Curiosity engages"}
            ],
            "recommended_variant_id": 4,
            "recommendation_reasoning": "[DEMO] Social proof is most effective",
            "platform_best_practices": ["[DEMO] Add API key for real recommendations"]
        })
    
    elif prompt_type == "sentiment":
        return json.dumps({
            "sentiment_scores": {
                "positive": 72, "neutral": 15, "negative": 13,
                "trend": "improving", "overall_score": 7.2, "nps_estimate": 42
            },
            "positive_themes": [
                {"theme": "[DEMO] Great product", "count": 50, "example_quote": "[DEMO] Love it", "sentiment_intensity": "high"},
                {"theme": "[DEMO] Good support", "count": 30, "example_quote": "[DEMO] Team was helpful", "sentiment_intensity": "high"}
            ],
            "negative_themes": [
                {"theme": "[DEMO] Price concerns", "count": 20, "example_quote": "[DEMO] Expensive", "sentiment_intensity": "medium"}
            ],
            "high_impact_comments": [
                {"comment": "[DEMO] Game changing tool", "sentiment": "positive", "emotion": "joy", "impact_score": 9}
            ],
            "word_cloud": [
                {"word": "amazing", "frequency": 25}, {"word": "great", "frequency": 20}
            ],
            "campaign_angles": [
                {"angle": "[DEMO] Quality focus", "description": "[DEMO] Highlight quality", "based_on": "positive", "priority": "high"}
            ],
            "voice_of_customer": "[DEMO] This is a sample analysis. Add your real API key for actual Claude analysis."
        })
    
    elif prompt_type == "validation":
        return json.dumps({
            "overall_score": 8,
            "tone_platform_fit": [],
            "suggestions": ["[DEMO] Add API key for real validation"],
            "goal_alignment": "[DEMO] Sample alignment",
            "audience_fit": "[DEMO] Sample fit"
        })
    
    elif prompt_type == "repurpose":
        return json.dumps({
            "insights": {
                "top_5_key_insights": ["[DEMO] Insight 1", "[DEMO] Insight 2", "[DEMO] Insight 3", "[DEMO] Insight 4", "[DEMO] Insight 5"],
                "most_quotable_lines": ["[DEMO] Quote line 1", "[DEMO] Quote line 2"],
                "main_argument_summary": "[DEMO] Sample summary of main points",
                "content_coverage_map": [{"section": "[DEMO] Section 1", "usage_count": 5, "percentage": 40}]
            },
            "generated_content": {
                "linkedin": [{"type": "Post", "content": "[DEMO] LinkedIn content here"}],
                "twitter": [{"angle": "Stat", "content": "[DEMO] Tweet here"}]
            }
        })
    
    return "{}"


def call_claude(system_prompt: str, user_prompt: str, max_tokens: int = 4096, prompt_type: str = "content") -> str:
    """Call Claude API with fallback to demo mode if API key is invalid"""
    
    # If in demo mode, return demo response
    if IS_DEMO_MODE:
        print(f"DEBUG: call_claude - Using demo mode (IS_DEMO_MODE={IS_DEMO_MODE})")
        return get_demo_response(prompt_type)
    
    try:
        print(f"DEBUG: call_claude - Calling Claude API with model={MODEL}")
        response = client.messages.create(
            model=MODEL,
            max_tokens=max_tokens,
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}],
        )
        print(f"DEBUG: Claude API call successful")
        return response.content[0].text
    except Exception as e:
        # If API call fails, return demo response
        print(f"DEBUG: Claude API Error: {str(e)}")
        return get_demo_response(prompt_type)
