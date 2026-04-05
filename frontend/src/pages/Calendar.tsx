import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Loading, Alert, Textarea } from '../components/UI';
import { calendarApi, brandApi } from '../api/client';
import { CalendarEntry, Brand } from '../types';
import { Trash2, Plus, Calendar as CalendarIcon } from 'lucide-react';

export const CalendarPage: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [entries, setEntries] = useState<CalendarEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content_type: '',
    platform: '',
    publish_date: '',
    status: 'Draft',
    content_snippet: '',
  });

  useEffect(() => {
    loadBrands();
  }, []);

  useEffect(() => {
    if (selectedBrand) {
      loadEntries();
    }
  }, [selectedBrand]);

  const loadBrands = async () => {
    try {
      const response = await brandApi.list();
      setBrands(response.data);
      if (response.data.length > 0) {
        setSelectedBrand(response.data[0]);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load brands');
    }
  };

  const loadEntries = async () => {
    if (!selectedBrand) return;
    try {
      setLoading(true);
      const response = await calendarApi.getEntries(selectedBrand.id!);
      setEntries(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load entries');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrand) {
      setError('Please select a brand');
      return;
    }

    try {
      await calendarApi.create({
        brand_id: selectedBrand.id,
        ...formData,
      });
      setSuccess('Entry added to calendar!');
      setFormData({
        title: '',
        content_type: '',
        platform: '',
        publish_date: '',
        status: 'Draft',
        content_snippet: '',
      });
      setShowForm(false);
      await loadEntries();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to add entry');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this entry?')) return;
    try {
      await calendarApi.delete(id);
      setSuccess('Entry deleted!');
      await loadEntries();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete entry');
    }
  };

  const contentTypeOptions = ['Blog Post', 'Social Media', 'Email', 'Video', 'Infographic', 'Webinar'];
  const platformOptions = ['LinkedIn', 'Twitter', 'Instagram', 'Facebook', 'Email', 'Blog', 'YouTube'];
  const statusOptions = ['Draft', 'Scheduled', 'Published'];

  const groupedByDate = entries.reduce((acc, entry) => {
    const date = new Date(entry.publish_date).toLocaleDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(entry);
    return acc;
  }, {} as Record<string, CalendarEntry[]>);

  const sortedDates = Object.keys(groupedByDate).sort();

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Content Calendar</h1>
        <p className="text-gray-600">Manage and schedule your content across platforms</p>
      </div>

      {error && <Alert type="error" message={error} className="mb-4" />}
      {success && <Alert type="success" message={success} className="mb-4" />}

      <Card title="Calendar Settings">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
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
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4" />
            Add Entry
          </Button>
        </div>
      </Card>

      {showForm && (
        <Card title="Add Calendar Entry" className="mt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Product Launch Announcement"
              required
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
                <select
                  value={formData.content_type}
                  onChange={(e) => setFormData({ ...formData, content_type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select type</option>
                  {contentTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Platform</label>
                <select
                  value={formData.platform}
                  onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select platform</option>
                  {platformOptions.map((platform) => (
                    <option key={platform} value={platform}>
                      {platform}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Publish Date"
                type="date"
                value={formData.publish_date}
                onChange={(e) => setFormData({ ...formData, publish_date: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Textarea
              label="Content Snippet"
              value={formData.content_snippet}
              onChange={(e) => setFormData({ ...formData, content_snippet: e.target.value })}
              placeholder="Optional: Add a snippet or note about the content"
              rows={3}
            />

            <div className="flex gap-2">
              <Button variant="primary" type="submit">
                Add Entry
              </Button>
              <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card title="Calendar View" className="mt-6">
        {loading ? (
          <Loading message="Loading calendar..." />
        ) : entries.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No entries yet. Add one to get started!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {sortedDates.map((date) => (
              <div key={date}>
                <h3 className="font-semibold text-gray-800 mb-3 text-lg">{date}</h3>
                <div className="space-y-2 ml-4">
                  {groupedByDate[date].map((entry) => (
                    <div
                      key={entry.id}
                      className={`p-4 rounded-lg border-l-4 ${
                        entry.status === 'Published'
                          ? 'bg-green-50 border-green-500'
                          : entry.status === 'Scheduled'
                          ? 'bg-blue-50 border-blue-500'
                          : 'bg-gray-50 border-gray-400'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">{entry.title}</p>
                          <div className="flex gap-3 mt-1 text-xs text-gray-600">
                            <span className="bg-gray-200 px-2 py-1 rounded">{entry.platform}</span>
                            <span className="bg-gray-200 px-2 py-1 rounded">{entry.content_type}</span>
                            <span
                              className={`px-2 py-1 rounded ${
                                entry.status === 'Published'
                                  ? 'bg-green-200 text-green-800'
                                  : entry.status === 'Scheduled'
                                  ? 'bg-blue-200 text-blue-800'
                                  : 'bg-gray-200 text-gray-800'
                              }`}
                            >
                              {entry.status}
                            </span>
                          </div>
                          {entry.content_snippet && (
                            <p className="text-xs text-gray-600 mt-2 italic">{entry.content_snippet}</p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleDelete(entry.id!)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
