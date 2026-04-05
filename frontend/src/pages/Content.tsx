import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, Input, Button, Loading, Alert, Textarea } from '../components/UI';
import { contentApi, brandApi } from '../api/client';
import { GeneratedContent, Brand } from '../types';
import { Copy, Download, Mail, Share2 } from 'lucide-react';

export const ContentPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const brandId = searchParams.get('brand');
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [activeTab, setActiveTab] = useState('linkedin');

  useEffect(() => {
    loadBrands();
  }, []);

  useEffect(() => {
    if (brandId && brands.length > 0) {
      const brand = brands.find((b) => b.id === Number(brandId));
      if (brand) setSelectedBrand(brand);
    }
  }, [brandId, brands]);

  const loadBrands = async () => {
    try {
      const response = await brandApi.list();
      setBrands(response.data);
      if (brandId) {
        const brand = response.data.find((b: Brand) => b.id === Number(brandId));
        if (brand) setSelectedBrand(brand);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load brands');
    }
  };

  const handleGenerate = async () => {
    if (!selectedBrand || !topic.trim()) {
      setError('Please select a brand and enter a topic');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await contentApi.generate({
        brand_id: selectedBrand.id,
        topic: topic.trim(),
      });
      // Extract content from nested structure
      setGeneratedContent(response.data.content || response.data);
      setActiveTab('linkedin');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate content');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const renderLinkedInContent = () => (
    <div className="space-y-4">
      {generatedContent?.linkedin?.map((item, idx) => (
        <div key={idx} className="bg-gray-50 p-4 rounded-lg">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-medium">{item.type}</p>
              <p className="text-xs text-gray-500">{item.tone_label}</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => copyToClipboard(item.content)}>
              <Copy className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-gray-700 text-sm whitespace-pre-wrap">{item.content}</p>
        </div>
      ))}
    </div>
  );

  const renderInstagramContent = () => (
    <div className="space-y-4">
      <div className="bg-pink-50 p-4 rounded-lg">
        <p className="font-medium mb-2">With Emojis</p>
        <p className="text-gray-700 text-sm whitespace-pre-wrap mb-2">{generatedContent?.instagram?.with_emojis?.caption}</p>
        <p className="text-xs text-gray-500 mb-2">Hashtags: {generatedContent?.instagram?.with_emojis?.hashtags?.join(' ')}</p>
        <Button size="sm" variant="secondary" onClick={() => copyToClipboard(generatedContent?.instagram?.with_emojis?.caption)}>
          Copy
        </Button>
      </div>
      <div className="bg-pink-50 p-4 rounded-lg">
        <p className="font-medium mb-2">Without Emojis</p>
        <p className="text-gray-700 text-sm whitespace-pre-wrap mb-2">{generatedContent?.instagram?.without_emojis?.caption}</p>
        <p className="text-xs text-gray-500 mb-2">Hashtags: {generatedContent?.instagram?.without_emojis?.hashtags?.join(' ')}</p>
        <Button size="sm" variant="secondary" onClick={() => copyToClipboard(generatedContent?.instagram?.without_emojis?.caption)}>
          Copy
        </Button>
      </div>
    </div>
  );

  const renderTwitterContent = () => (
    <div className="space-y-3">
      {generatedContent?.twitter?.map((item, idx) => (
        <div key={idx} className="bg-blue-50 p-4 rounded-lg">
          <div className="flex justify-between items-start mb-2">
            <p className="font-medium text-sm">{item.angle}</p>
            <Button size="sm" variant="secondary" onClick={() => copyToClipboard(item.content)}>
              <Copy className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-gray-700 text-sm whitespace-pre-wrap">{item.content}</p>
        </div>
      ))}
    </div>
  );

  const renderEmailContent = () => (
    <div className="bg-purple-50 p-4 rounded-lg space-y-3">
      <div>
        <p className="font-medium text-sm mb-1">Subject Line</p>
        <p className="text-gray-700 text-sm">{generatedContent?.email?.subject_line}</p>
        <Button size="sm" variant="secondary" onClick={() => copyToClipboard(generatedContent?.email?.subject_line)} className="mt-2">
          Copy
        </Button>
      </div>
      <div>
        <p className="font-medium text-sm mb-1">Body</p>
        <p className="text-gray-700 text-sm whitespace-pre-wrap">{generatedContent?.email?.body}</p>
        <Button size="sm" variant="secondary" onClick={() => copyToClipboard(generatedContent?.email?.body)} className="mt-2">
          Copy
        </Button>
      </div>
      <div>
        <p className="font-medium text-sm mb-1">CTA</p>
        <p className="text-gray-700 text-sm">{generatedContent?.email?.cta}</p>
      </div>
    </div>
  );

  const tabs = [
    { id: 'linkedin', label: 'LinkedIn', content: renderLinkedInContent },
    { id: 'instagram', label: 'Instagram', content: renderInstagramContent },
    { id: 'twitter', label: 'Twitter', content: renderTwitterContent },
    { id: 'email', label: 'Email', content: renderEmailContent },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Content Generation</h1>
        <p className="text-gray-600">Generate platform-specific content with brand consistency</p>
      </div>

      {error && <Alert type="error" message={error} className="mb-4" />}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <Card title="Generate Content">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Brand</label>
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

              <Textarea
                label="Topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter the topic you want content for (e.g., 'Product launch tips for SaaS')"
                rows={3}
              />

              <Button variant="primary" onClick={handleGenerate} disabled={loading}>
                {loading ? 'Generating...' : 'Generate Content'}
              </Button>
            </div>
          </Card>
        </div>

        <div>
          <Card title="Brand Info">
            {selectedBrand ? (
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Name:</span> {selectedBrand.brand_name}
                </p>
                <p>
                  <span className="font-medium">Industry:</span> {selectedBrand.industry}
                </p>
                <p>
                  <span className="font-medium">Tones:</span> {selectedBrand.brand_tones?.join(', ')}
                </p>
                <p>
                  <span className="font-medium">Platforms:</span> {selectedBrand.platforms?.join(', ')}
                </p>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Select a brand to view details</p>
            )}
          </Card>
        </div>
      </div>

      {generatedContent && (
        <Card title="Generated Content" className="mt-6">
          <div className="space-y-4">
            <div className="flex gap-2 border-b">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === tab.id ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div>
              {tabs.find((tab) => tab.id === activeTab)?.content?.()}
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-700 mb-2">
                <span className="font-medium">Tone Consistency Score:</span> {generatedContent.tone_consistency_score}%
              </p>
              <p className="text-sm text-gray-600">{generatedContent.tone_consistency_notes}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
