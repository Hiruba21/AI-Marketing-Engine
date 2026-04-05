import React, { useState } from 'react';
import { Brand } from '../types';
import { Button, Input, Select, Card, Textarea } from './UI';

interface BrandFormProps {
  initialData?: Brand;
  onSubmit: (data: Brand) => void;
  isLoading?: boolean;
}

export const BrandForm: React.FC<BrandFormProps> = ({ initialData, onSubmit, isLoading = false }) => {
  const [formData, setFormData] = useState<Brand>(
    initialData || {
      brand_name: '',
      industry: '',
      target_audience: '',
      brand_tones: [],
      keywords_include: '',
      keywords_avoid: '',
      campaign_name: '',
      campaign_goal: '',
      campaign_duration: '',
      platforms: [],
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const toneOptions = [
    { value: 'Professional', label: 'Professional' },
    { value: 'Playful', label: 'Playful' },
    { value: 'Friendly', label: 'Friendly' },
    { value: 'Educational', label: 'Educational' },
    { value: 'Inspirational', label: 'Inspirational' },
    { value: 'Corporate', label: 'Corporate' },
    { value: 'Casual', label: 'Casual' },
    { value: 'Urgent', label: 'Urgent' },
  ];

  const platformOptions = [
    { value: 'LinkedIn', label: 'LinkedIn' },
    { value: 'Instagram', label: 'Instagram' },
    { value: 'Twitter', label: 'Twitter' },
    { value: 'Facebook', label: 'Facebook' },
    { value: 'TikTok', label: 'TikTok' },
    { value: 'Email', label: 'Email' },
    { value: 'Blog', label: 'Blog' },
    { value: 'YouTube', label: 'YouTube' },
  ];

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.brand_name) newErrors.brand_name = 'Brand name is required';
    if (!formData.industry) newErrors.industry = 'Industry is required';
    if (!formData.target_audience) newErrors.target_audience = 'Target audience is required';
    if (formData.brand_tones.length === 0) newErrors.brand_tones = 'Select at least one tone';
    if (!formData.campaign_name) newErrors.campaign_name = 'Campaign name is required';
    if (formData.platforms.length === 0) newErrors.platforms = 'Select at least one platform';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const handleMultiSelect = (field: 'brand_tones' | 'platforms', value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(value) ? prev[field].filter((v) => v !== value) : [...prev[field], value],
    }));
  };

  return (
    <Card title={initialData ? 'Edit Brand' : 'Create New Brand'}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Brand Name"
          value={formData.brand_name}
          onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
          error={errors.brand_name}
        />

        <Input
          label="Industry"
          value={formData.industry}
          onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
          error={errors.industry}
          placeholder="e.g., SaaS, E-commerce, Education"
        />

        <Textarea
          label="Target Audience"
          value={formData.target_audience}
          onChange={(e) => setFormData({ ...formData, target_audience: e.target.value })}
          error={errors.target_audience}
          placeholder="Describe your ideal customer"
          rows={3}
        />

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-3">Brand Tones</label>
          <div className="grid grid-cols-2 gap-3">
            {toneOptions.map((tone) => (
              <label key={tone.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.brand_tones.includes(tone.value)}
                  onChange={() => handleMultiSelect('brand_tones', tone.value)}
                  className="w-4 h-4 rounded"
                />
                {tone.label}
              </label>
            ))}
          </div>
          {errors.brand_tones && <p className="text-red-500 text-sm mt-2">{errors.brand_tones}</p>}
        </div>

        <Input
          label="Keywords to Include"
          value={formData.keywords_include}
          onChange={(e) => setFormData({ ...formData, keywords_include: e.target.value })}
          placeholder="Comma-separated keywords"
        />

        <Input
          label="Keywords to Avoid"
          value={formData.keywords_avoid}
          onChange={(e) => setFormData({ ...formData, keywords_avoid: e.target.value })}
          placeholder="Comma-separated keywords"
        />

        <Input
          label="Campaign Name"
          value={formData.campaign_name}
          onChange={(e) => setFormData({ ...formData, campaign_name: e.target.value })}
          error={errors.campaign_name}
        />

        <Textarea
          label="Campaign Goal"
          value={formData.campaign_goal}
          onChange={(e) => setFormData({ ...formData, campaign_goal: e.target.value })}
          placeholder="What do you want to achieve?"
          rows={2}
        />

        <Input
          label="Campaign Duration"
          value={formData.campaign_duration}
          onChange={(e) => setFormData({ ...formData, campaign_duration: e.target.value })}
          placeholder="e.g., 3 months, Q1 2024"
        />

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-3">Platforms</label>
          <div className="grid grid-cols-2 gap-3">
            {platformOptions.map((platform) => (
              <label key={platform.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.platforms.includes(platform.value)}
                  onChange={() => handleMultiSelect('platforms', platform.value)}
                  className="w-4 h-4 rounded"
                />
                {platform.label}
              </label>
            ))}
          </div>
          {errors.platforms && <p className="text-red-500 text-sm mt-2">{errors.platforms}</p>}
        </div>

        <div className="flex gap-4">
          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : initialData ? 'Update Brand' : 'Create Brand'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
