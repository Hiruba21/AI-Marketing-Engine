import React, { useState, useEffect } from 'react';
import { Card, Alert, Loading, Button } from '../components/UI';
import { brandApi } from '../api/client';
import { Brand, ValidationResult } from '../types';
import { CheckCircle, AlertCircle, BarChart3, Trash2 } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      setLoading(true);
      const response = await brandApi.list();
      setBrands(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBrand = async (brandId: number, brandName: string) => {
    if (confirm(`Are you sure you want to remove "${brandName}"? This action cannot be undone.`)) {
      try {
        await brandApi.delete(brandId);
        setBrands(brands.filter(b => b.id !== brandId));
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to delete brand');
      }
    }
  };

  if (loading) return <Loading message="Loading dashboard..." />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Marketing Dashboard</h1>
        <p className="text-gray-600">Welcome to your AI-powered marketing engine</p>
      </div>

      {error && <Alert type="error" message={error} />}

      {brands.length === 0 ? (
        <Card title="Getting Started">
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No brands created yet. Start by creating your first brand profile.</p>
            <a href="/brand" className="text-blue-600 hover:text-blue-800 font-medium">
              Create your first brand →
            </a>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {brands.map((brand) => (
            <Card key={brand.id} title={brand.brand_name}>
              <div className="space-y-3">
                <p className="text-gray-600">
                  <span className="font-medium">Industry:</span> {brand.industry}
                </p>
                <p className="text-gray-600">
                  <span className="font-medium">Campaign:</span> {brand.campaign_name}
                </p>
                <p className="text-gray-600">
                  <span className="font-medium">Platforms:</span> {brand.platforms?.join(', ') || 'N/A'}
                </p>
                <p className="text-gray-600">
                  <span className="font-medium">Tones:</span> {brand.brand_tones?.join(', ') || 'N/A'}
                </p>
                <div className="pt-4 flex gap-2">
                  <a
                    href={`/brand?id=${brand.id}`}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                  >
                    Manage
                  </a>
                  <a
                    href={`/content?brand=${brand.id}`}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                  >
                    Generate Content
                  </a>
                  <button
                    onClick={() => handleDeleteBrand(brand.id, brand.brand_name)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Quick Links">
          <div className="space-y-3">
            <a href="/brand" className="block text-blue-600 hover:text-blue-800 font-medium">
              → Manage Brands
            </a>
            <a href="/content" className="block text-blue-600 hover:text-blue-800 font-medium">
              → Generate Content
            </a>
            <a href="/ads" className="block text-blue-600 hover:text-blue-800 font-medium">
              → Create Ads
            </a>
          </div>
        </Card>

        <Card title="Features">
          <div className="space-y-2 text-sm text-gray-600">
            <p>✓ Brand Management</p>
            <p>✓ Content Generation</p>
            <p>✓ Ad Copy Variants</p>
            <p>✓ Sentiment Analysis</p>
            <p>✓ Content Calendar</p>
            <p>✓ Content Repurposing</p>
          </div>
        </Card>

        <Card title="Tips">
          <div className="space-y-2 text-sm text-gray-600">
            <p>💡 Start by creating a brand profile</p>
            <p>💡 Generate content with AI assistance</p>
            <p>💡 Analyze sentiment of customer feedback</p>
            <p>💡 Repurpose existing content</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
