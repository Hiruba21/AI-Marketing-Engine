import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Loading, Alert, Select, Textarea } from '../components/UI';
import { sentimentApi, brandApi } from '../api/client';
import { SentimentAnalysisResult, Brand } from '../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const SentimentPage: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [content, setContent] = useState('');
  const [sourceType, setSourceType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SentimentAnalysisResult | null>(null);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      const response = await brandApi.list();
      setBrands(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load brands');
    }
  };

  const handleAnalyze = async () => {
    if (!selectedBrand || !content.trim() || !sourceType) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await sentimentApi.analyse({
        brand_id: selectedBrand.id,
        content: content.trim(),
        source_type: sourceType,
      });
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to analyze sentiment');
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'declining':
        return <TrendingDown className="w-5 h-5 text-red-600" />;
      default:
        return <Minus className="w-5 h-5 text-gray-600" />;
    }
  };

  const sourceTypeOptions = [
    { value: 'reviews', label: 'Customer Reviews' },
    { value: 'survey', label: 'Survey Responses' },
    { value: 'social_media', label: 'Social Media Comments' },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Sentiment Analysis</h1>
        <p className="text-gray-600">Analyze customer sentiment and extract actionable insights</p>
      </div>

      {error && <Alert type="error" message={error} className="mb-4" />}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <Card title="Analyze Sentiment">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                <select
                  value={selectedBrand?.id || ''}
                  onChange={(e) => {
                    const brand = brands.find((b) => b.id === Number(e.target.value));
                    setSelectedBrand(brand || null);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a brand</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.brand_name}
                    </option>
                  ))}
                </select>
              </div>

              <Select
                label="Source Type"
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
                options={sourceTypeOptions}
              />

              <Textarea
                label="Content to Analyze"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste customer reviews, survey responses, or social media comments here. You can paste multiple entries separated by newlines."
                rows={6}
              />

              <p className="text-xs text-gray-500">
                Tip: Paste multiple entries separated by newlines for better insights from aggregated data
              </p>

              <Button variant="primary" onClick={handleAnalyze} disabled={loading}>
                {loading ? 'Analyzing...' : 'Analyze Sentiment'}
              </Button>
            </div>
          </Card>
        </div>

        <div>
          <Card title="Guidelines">
            <div className="space-y-3 text-sm text-gray-600">
              <div>
                <p className="font-medium text-gray-700 mb-1">💡 Tips</p>
                <p className="text-xs">More data = better analysis. Include at least 5-10 entries for accuracy.</p>
              </div>
              <div>
                <p className="font-medium text-gray-700 mb-1">📊 Sources</p>
                <p className="text-xs">Works best with reviews, survey responses, and social comments.</p>
              </div>
              <div>
                <p className="font-medium text-gray-700 mb-1">📝 Format</p>
                <p className="text-xs">One entry per line or separated by clear breaks.</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {result && (
        <>
          <Card title="Sentiment Results" className="mt-6">
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500 text-center">
                <p className="text-3xl font-bold text-green-600">{result.sentiment_scores.positive}%</p>
                <p className="text-sm text-gray-600">Positive</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-gray-500 text-center">
                <p className="text-3xl font-bold text-gray-600">{result.sentiment_scores.neutral}%</p>
                <p className="text-sm text-gray-600">Neutral</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500 text-center">
                <p className="text-3xl font-bold text-red-600">{result.sentiment_scores.negative}%</p>
                <p className="text-sm text-gray-600">Negative</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                <div className="flex items-center gap-1 mb-1">
                  {getTrendIcon(result.sentiment_scores.trend)}
                  <p className="text-sm font-medium text-gray-700">Trend</p>
                </div>
                <p className="text-2xl font-bold text-blue-600 capitalize">{result.sentiment_scores.trend}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Overall Score</p>
                <p className="text-4xl font-bold text-blue-600">{result.sentiment_scores.overall_score}/10</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">NPS Estimate</p>
                <p className="text-4xl font-bold text-purple-600">{result.sentiment_scores.nps_estimate}</p>
              </div>
            </div>
          </Card>

          {result.positive_themes && result.positive_themes.length > 0 && (
            <Card title="What Customers Love ✨" className="mt-6">
              <div className="space-y-3">
                {result.positive_themes.map((theme, idx) => (
                  <div key={idx} className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-medium text-green-900">{theme.theme}</p>
                      <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded font-medium">
                        {theme.count} mentions
                      </span>
                    </div>
                    <p className="text-sm text-green-800 italic mb-2">"{theme.example_quote}"</p>
                    <p className="text-xs text-green-700">Intensity: {theme.sentiment_intensity}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {result.negative_themes && result.negative_themes.length > 0 && (
            <Card title="Areas for Improvement ⚠️" className="mt-6">
              <div className="space-y-3">
                {result.negative_themes.map((theme, idx) => (
                  <div key={idx} className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-medium text-red-900">{theme.theme}</p>
                      <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded font-medium">
                        {theme.count} mentions
                      </span>
                    </div>
                    <p className="text-sm text-red-800 italic mb-2">"{theme.example_quote}"</p>
                    <p className="text-xs text-red-700">Intensity: {theme.sentiment_intensity}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {result.actionable_insights && result.actionable_insights.length > 0 && (
            <Card title="Actionable Insights 💡" className="mt-6">
              <div className="space-y-2">
                {result.actionable_insights.map((insight, idx) => (
                  <div key={idx} className="flex gap-3 p-3 bg-blue-50 rounded-lg">
                    <span className="text-lg">→</span>
                    <p className="text-sm text-gray-700">{insight}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
};
