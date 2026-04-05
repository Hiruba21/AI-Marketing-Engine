export interface Brand {
  id?: number;
  brand_name: string;
  industry: string;
  target_audience: string;
  brand_tones: string[];
  keywords_include: string;
  keywords_avoid: string;
  campaign_name: string;
  campaign_goal: string;
  campaign_duration: string;
  platforms: string[];
}

export interface ValidationResult {
  overall_score: number;
  tone_platform_fit: Array<{
    platform: string;
    tone: string;
    warning?: string;
    severity: 'warning' | 'error' | 'info';
  }>;
  suggestions: string[];
  goal_alignment: string;
  audience_fit: string;
}

export interface ContentGenerationRequest {
  brand_id: number;
  topic: string;
}

export interface GeneratedContent {
  id?: number;
  brand_id: number;
  topic: string;
  linkedin: Array<{ type: string; content: string; tone_label: string }>;
  instagram: { with_emojis: any; without_emojis: any };
  twitter: Array<{ angle: string; content: string }>;
  video_scripts: Array<{ duration: string; hook: string; body: string; cta: string }>;
  email: { subject_line: string; body: string; cta: string };
  blog_outline: any;
  google_ads: Array<{ headline1: string; headline2: string; headline3: string; description: string }>;
  seo: { meta_title: string; meta_description: string };
  tone_consistency_score: number;
  tone_consistency_notes: string;
}

export interface AdVariant {
  id: number;
  tone_label: string;
  headline: string;
  body: string;
  cta: string;
  platform_specific_notes: string;
  predicted_performance: 'High' | 'Medium' | 'Low';
  reasoning: string;
}

export interface AdGenerationResult {
  variants: AdVariant[];
  recommended_variant_id: number;
  recommendation_reasoning: string;
  platform_best_practices: string[];
}

export interface SentimentScores {
  positive: number;
  neutral: number;
  negative: number;
  trend: 'improving' | 'stable' | 'declining';
  overall_score: number;
  nps_estimate: number;
}

export interface SentimentAnalysisResult {
  sentiment_scores: SentimentScores;
  positive_themes: Array<{ theme: string; count: number; example_quote: string; sentiment_intensity: string }>;
  negative_themes: Array<{ theme: string; count: number; example_quote: string; sentiment_intensity: string }>;
  actionable_insights: string[];
  competitor_comparison?: any;
}

export interface CalendarEntry {
  id?: number;
  brand_id: number;
  title: string;
  content_type: string;
  platform: string;
  publish_date: string;
  status: 'Draft' | 'Scheduled' | 'Published';
  content_snippet?: string;
}

export interface RepurposeRequest {
  brand_id: number;
  asset_name: string;
  asset_type: 'blog_post' | 'podcast_transcript' | 'webinar_transcript';
  content: string;
}

export interface RepurposeResult {
  insights: {
    top_5_key_insights: string[];
    most_quotable_lines: string[];
    main_argument_summary: string;
    content_coverage_map: Array<{ section: string; usage_count: number; percentage: number }>;
  };
  attribution: string;
  [key: string]: any;
}
