import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, Input, Button, Loading, Alert, Select, Textarea } from '../components/UI';
import { adsApi, brandApi } from '../api/client';
import { AdGenerationResult, Brand } from '../types';
import { Copy, TrendingUp } from 'lucide-react';

export const AdsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [product, setProduct] = useState('');
  const [audience, setAudience] = useState('');
  const [platform, setPlatform] = useState('');
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdGenerationResult | null>(null);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      const response = await brandApi.list();
      setBrands(response.data);
      if (searchParams.get('brand')) {
        const brand = response.data.find((b: Brand) => b.id === Number(searchParams.get('brand')));
        if (brand) setSelectedBrand(brand);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load brands');
    }
  };

  const handleGenerate = async () => {
    if (!selectedBrand || !product || !audience || !platform || !goal) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await adsApi.generate({
        brand_id: selectedBrand.id,
        product,
        audience,
        platform,
        goal,
      });
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate ads');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const platformOptions = [
    { value: 'LinkedIn', label: 'LinkedIn' },
    { value: 'Facebook', label: 'Facebook' },
    { value: 'Google Ads', label: 'Google Ads' },
    { value: 'Instagram', label: 'Instagram' },
    { value: 'Twitter', label: 'Twitter' },
    { value: 'TikTok', label: 'TikTok' },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Ad Copy Generator</h1>
        <p className="text-gray-600">Generate high-converting ad variants with multiple angles</p>
      </div>

      {error && <Alert type="error" message={error} className="mb-4" />}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <Card title="Generate Ad Variants">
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
                label="Product/Service"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="What are you advertising?"
              />

              <Textarea
                label="Target Audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="Describe your target audience"
                rows={2}
              />

              <Select
                label="Platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                options={platformOptions}
              />

              <Textarea
                label="Campaign Goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="What's the primary goal? (awareness, conversions, engagement, etc.)"
                rows={2}
              />

              <Button variant="primary" onClick={handleGenerate} disabled={loading}>
                {loading ? 'Generating...' : 'Generate Ad Variants'}
              </Button>
            </div>
          </Card>
        </div>

        <div>
          <Card title="Selected Brand">
            {selectedBrand ? (
              <div className="space-y-2 text-sm">
                <p className="font-medium">{selectedBrand.brand_name}</p>
                <p className="text-gray-500">{selectedBrand.industry}</p>
                <p>
                  <span className="font-medium">Tones:</span>
                </p>
                <p className="text-sm text-gray-600">{selectedBrand.brand_tones?.join(', ')}</p>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Select a brand to view details</p>
            )}
          </Card>
        </div>
      </div>

      {result && (
        <Card title="Generated Ad Variants" className="mt-6">
          <div className="space-y-4">
            {result.recommended_variant_id && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                <p className="font-medium text-green-800 mb-1">🏆 Recommended Variant</p>
                <p className="text-sm text-green-700">{result.recommendation_reasoning}</p>
              </div>
            )}

            {result.platform_best_practices && result.platform_best_practices.length > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="font-medium mb-2 text-sm">Platform Best Practices</p>
                <ul className="space-y-1 text-sm text-gray-700">
                  {result.platform_best_practices.map((practice, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span>•</span>
                      <span>{practice}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-4">
              {result.variants.map((variant) => (
                <div
                  key={variant.id}
                  className={`border-l-4 p-4 rounded-lg ${
                    variant.id === result.recommended_variant_id
                      ? 'bg-green-50 border-green-500'
                      : 'bg-gray-50 border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-medium">Variant {variant.id}</p>
                      <p className="text-sm text-gray-600">{variant.tone_label}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded ${
                          variant.predicted_performance === 'High'
                            ? 'bg-green-200 text-green-800'
                            : variant.predicted_performance === 'Medium'
                            ? 'bg-yellow-200 text-yellow-800'
                            : 'bg-red-200 text-red-800'
                        }`}
                      >
                        {variant.predicted_performance} Potential
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-1">Headline</p>
                      <p className="text-sm text-gray-800">{variant.headline}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-1">Body</p>
                      <p className="text-sm text-gray-800 whitespace-pre-wrap">{variant.body}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-1">CTA</p>
                      <p className="text-sm text-gray-800">{variant.cta}</p>
                    </div>
                  </div>

                  <div className="mb-3 p-2 bg-blue-50 rounded text-sm">
                    <p className="font-medium text-blue-900 mb-1">Reasoning</p>
                    <p className="text-blue-800 text-xs">{variant.reasoning}</p>
                  </div>

                  <p className="text-xs text-gray-600 mb-3">{variant.platform_specific_notes}</p>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const fullAd = `Headline: ${variant.headline}\n\nBody: ${variant.body}\n\nCTA: ${variant.cta}`;
                      copyToClipboard(fullAd);
                    }}
                  >
                    <Copy className="w-4 h-4" />
                    Copy Full Ad
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
