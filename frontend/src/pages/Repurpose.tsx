import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Loading, Alert, Textarea, Select } from '../components/UI';
import { repurposeApi, brandApi } from '../api/client';
import { RepurposeResult, Brand } from '../types';
import { Copy, Lightbulb } from 'lucide-react';

export const RepurposePage: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RepurposeResult | null>(null);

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

  const handleRepurpose = async () => {
    if (!selectedBrand || !assetName || !assetType || !content.trim()) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await repurposeApi.repurpose({
        brand_id: selectedBrand.id,
        asset_name: assetName,
        asset_type: assetType,
        content: content.trim(),
      });
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to repurpose content');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const assetTypeOptions = [
    { value: 'blog_post', label: 'Blog Post' },
    { value: 'podcast_transcript', label: 'Podcast Transcript' },
    { value: 'webinar_transcript', label: 'Webinar Transcript' },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Content Repurposing</h1>
        <p className="text-gray-600">Create multiple pieces of content from one source</p>
      </div>

      {error && <Alert type="error" message={error} className="mb-4" />}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <Card title="Repurpose Content">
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

              <Input
                label="Asset Name"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                placeholder="e.g., 'Marketing Automation Guide', 'Sales Strategy Podcast'"
              />

              <Select
                label="Asset Type"
                value={assetType}
                onChange={(e) => setAssetType(e.target.value)}
                options={assetTypeOptions}
              />

              <Textarea
                label="Content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste the full content of your blog post, podcast transcript, or webinar transcript here..."
                rows={8}
              />

              <Button variant="primary" onClick={handleRepurpose} disabled={loading}>
                {loading ? 'Analyzing...' : 'Repurpose Content'}
              </Button>
            </div>
          </Card>
        </div>

        <div>
          <Card title="How It Works">
            <div className="space-y-3 text-sm text-gray-600">
              <div>
                <p className="font-medium text-gray-700 mb-1">1. Select Brand</p>
                <p className="text-xs">Choose which brand profile to apply</p>
              </div>
              <div>
                <p className="font-medium text-gray-700 mb-1">2. Add Asset Details</p>
                <p className="text-xs">Name the source and select its type</p>
              </div>
              <div>
                <p className="font-medium text-gray-700 mb-1">3. Paste Content</p>
                <p className="text-xs">Paste your full blog post or transcript</p>
              </div>
              <div>
                <p className="font-medium text-gray-700 mb-1">4. Get Ideas</p>
                <p className="text-xs">Get insights and repurposing suggestions</p>
              </div>
            </div>
          </Card>

          <Card title="Supported Formats" className="mt-4">
            <div className="space-y-2 text-sm text-gray-600">
              <p>📝 Blog Posts</p>
              <p>🎙️ Podcast Transcripts</p>
              <p>🎥 Webinar Transcripts</p>
            </div>
          </Card>
        </div>
      </div>

      {result && (
        <>
          <Card title="Content Insights" className="mt-6">
            <div className="space-y-6">
              {result.insights?.main_argument_summary && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="font-medium text-gray-800 mb-2">Main Argument</p>
                  <p className="text-gray-700 text-sm">{result.insights.main_argument_summary}</p>
                </div>
              )}

              {result.insights?.top_5_key_insights && result.insights.top_5_key_insights.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-500" />
                    Top 5 Key Insights
                  </h3>
                  <div className="space-y-2">
                    {result.insights.top_5_key_insights.map((insight, idx) => (
                      <div key={idx} className="flex gap-3 p-3 bg-yellow-50 rounded-lg">
                        <span className="font-bold text-yellow-600 flex-shrink-0">{idx + 1}.</span>
                        <p className="text-sm text-gray-700">{insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.insights?.most_quotable_lines && result.insights.most_quotable_lines.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-800 mb-3">Most Quotable Lines</h3>
                  <div className="space-y-2">
                    {result.insights.most_quotable_lines.map((quote, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg border-l-4 border-gray-400 flex justify-between items-start gap-2">
                        <p className="text-sm text-gray-700 italic">"{quote}"</p>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => copyToClipboard(quote)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.insights?.content_coverage_map && result.insights.content_coverage_map.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-800 mb-3">Content Coverage</h3>
                  <div className="space-y-2">
                    {result.insights.content_coverage_map.map((coverage, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex justify-between mb-1">
                          <p className="text-sm font-medium">{coverage.section}</p>
                          <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">
                            {coverage.percentage}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-300 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${coverage.percentage}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{coverage.usage_count} uses identified</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.attribution && (
                <div className="bg-purple-50 p-3 rounded-lg border-l-4 border-purple-500">
                  <p className="text-xs text-gray-600 font-medium">Attribution</p>
                  <p className="text-sm text-gray-700">{result.attribution}</p>
                </div>
              )}
            </div>
          </Card>

          {result && Object.keys(result).filter(k => k !== 'insights' && k !== 'attribution').map((key) => {
            const value = result[key as keyof RepurposeResult];
            if (value && typeof value === 'object' && !Array.isArray(value)) {
              return (
                <Card key={key} title={key.replace(/_/g, ' ').charAt(0).toUpperCase() + key.replace(/_/g, ' ').slice(1)} className="mt-6">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <pre className="text-xs text-gray-700 overflow-auto">
                      {JSON.stringify(value, null, 2)}
                    </pre>
                  </div>
                </Card>
              );
            }
            return null;
          })}
        </>
      )}
    </div>
  );
};
