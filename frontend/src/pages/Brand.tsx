import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BrandForm } from '../components/BrandForm';
import { Card, Alert, Button, Loading } from '../components/UI';
import { brandApi } from '../api/client';
import { Brand, ValidationResult } from '../types';
import { CheckCircle, AlertCircle } from 'lucide-react';

export const BrandPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const brandId = searchParams.get('id');
  const [brand, setBrand] = useState<Brand | null>(null);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    loadBrands();
    if (brandId) {
      loadBrand(Number(brandId));
    }
  }, [brandId]);

  const loadBrands = async () => {
    try {
      const response = await brandApi.list();
      setBrands(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load brands');
    }
  };

  const loadBrand = async (id: number) => {
    try {
      setLoading(true);
      const response = await brandApi.get(id);
      setBrand(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load brand');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: Brand) => {
    try {
      setSaving(true);
      setError(null);
      if (brandId) {
        await brandApi.update(Number(brandId), data);
        setSuccess('Brand updated successfully!');
      } else {
        await brandApi.create(data);
        setSuccess('Brand created successfully!');
        setBrand(data);
      }
      await loadBrands();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save brand');
    } finally {
      setSaving(false);
    }
  };

  const handleValidate = async () => {
    if (!brandId) {
      setError('Please save the brand first before validating');
      return;
    }
    try {
      setValidating(true);
      const response = await brandApi.validate(Number(brandId));
      setValidation(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to validate campaign');
    } finally {
      setValidating(false);
    }
  };

  if (loading) return <Loading message="Loading brand..." />;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Brand Management</h1>
        <p className="text-gray-600">Create and manage your brand profiles</p>
      </div>

      {error && <Alert type="error" message={error} className="mb-4" />}
      {success && <Alert type="success" message={success} className="mb-4" />}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <BrandForm initialData={brand || undefined} onSubmit={handleSubmit} isLoading={saving} />

          {brandId && (
            <Card title="Campaign Validation" className="mt-6">
              <p className="text-gray-600 mb-4">Validate your campaign setup with AI-powered insights</p>
              <Button variant="primary" onClick={handleValidate} disabled={validating}>
                {validating ? 'Validating...' : 'Validate Campaign'}
              </Button>

              {validation && (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-bold text-blue-600">{validation.overall_score}/10</div>
                    <span className="text-gray-600">Overall Score</span>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Goal Alignment</h4>
                    <p className="text-gray-600">{validation.goal_alignment}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Audience Fit</h4>
                    <p className="text-gray-600">{validation.audience_fit}</p>
                  </div>

                  {validation.tone_platform_fit.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Platform-Tone Fit</h4>
                      <div className="space-y-2">
                        {validation.tone_platform_fit.map((fit, idx) => (
                          <div
                            key={idx}
                            className={`p-3 rounded-lg border-l-4 ${
                              fit.severity === 'warning' ? 'bg-yellow-50 border-yellow-500' : 'bg-blue-50 border-blue-500'
                            }`}
                          >
                            <p className="font-medium">
                              {fit.platform} + {fit.tone}
                            </p>
                            {fit.warning && <p className="text-sm text-gray-600">{fit.warning}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {validation.suggestions.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Suggestions</h4>
                      <ul className="space-y-1 text-sm text-gray-600">
                        {validation.suggestions.map((suggestion, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span>•</span>
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}
        </div>

        <div>
          <Card title="Your Brands">
            <div className="space-y-2">
              {brands.length === 0 ? (
                <p className="text-gray-500 text-sm">No brands yet</p>
              ) : (
                brands.map((b) => (
                  <a
                    key={b.id}
                    href={`/brand?id=${b.id}`}
                    className={`block p-3 rounded-lg border transition-colors ${
                      b.id === Number(brandId)
                        ? 'bg-blue-50 border-blue-300'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <p className="font-medium text-sm">{b.brand_name}</p>
                    <p className="text-xs text-gray-500">{b.industry}</p>
                  </a>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
