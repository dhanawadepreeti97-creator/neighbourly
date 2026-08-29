import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, CheckCircle, Plus, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { TOKEN_KEY, api } from '@/services/api';
import type { Category, Condition } from '@/types';

const CATEGORIES: Category[] = ['Tools','Home','Electronics','Books','Sports','Outdoor','Gardening','Events'];
const CONDITIONS: Condition[] = ['Like New','Good','Fair'];

interface AISuggestion {
  title: string; category: string; description: string;
  conditionSuggestion: string; tags: string[];
  lendingTips: string;
  confidence: number; disclaimer?: string;
}

export function LendPage() {
  const navigate = useNavigate();
  const { showToast, userLocation, currentUser } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '', description: '', category: 'Tools' as Category,
    condition: 'Good' as Condition, priceType: 'free' as 'free' | 'paid',
    pricePerDay: '', lendingDurationDays: '', tags: '',
  });
  const [previews, setPreviews]     = useState<string[]>([]);
  const [files, setFiles]           = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing]   = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<AISuggestion | null>(null);
  const [errors, setErrors]         = useState<Partial<Record<string, string>>>({});

  const set = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length + files.length > 5) { showToast('Max 5 images allowed', 'error'); return; }
    const newPreviews = selected.map(f => URL.createObjectURL(f));
    setPreviews(p => [...p, ...newPreviews]);
    setFiles(f => [...f, ...selected]);
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeImage = (i: number) => {
    setPreviews(p => p.filter((_, idx) => idx !== i));
    setFiles(f => f.filter((_, idx) => idx !== i));
  };

  // ── AI Assist ────────────────────────────────────────────────────────────────
  const handleAIAssist = async () => {
    if (files.length === 0) { showToast('Upload a photo first to use AI Assist', 'error'); return; }
    setAnalyzing(true);
    setAiSuggestion(null);
    try {
      // First upload the first image to Cloudinary to get a URL for AI analysis
      const token = localStorage.getItem(TOKEN_KEY);
      const uploadFd = new FormData();
      uploadFd.append('image', files[0]);
      const uploadRes = await fetch(`${import.meta.env.VITE_API_URL}/upload/item`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: uploadFd,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.message ?? 'Upload failed');

      // Pass URL to AI endpoint
      const aiRes = await api.post<{ success: boolean; suggestion: AISuggestion; source: string }>(
        '/ai/analyze-item',
        { imageUrl: uploadData.url, hint: form.title },
      );
      setAiSuggestion(aiRes.suggestion);
      showToast(aiRes.source === 'groq' ? 'AI analysis complete!' : 'AI suggestion ready (review before publishing)', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'AI analysis failed', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const applyAISuggestion = () => {
    if (!aiSuggestion) return;
    setForm(f => ({
      ...f,
      title:       aiSuggestion.title       || f.title,
      description: aiSuggestion.description || f.description,
      category:    (CATEGORIES.includes(aiSuggestion.category as Category) ? aiSuggestion.category : f.category) as Category,
      condition:   (CONDITIONS.includes(aiSuggestion.conditionSuggestion as Condition) ? aiSuggestion.conditionSuggestion : f.condition) as Condition,
      tags:        aiSuggestion.tags.join(', ') || f.tags,
    }));
    setAiSuggestion(null);
    showToast('AI suggestions applied — review before publishing', 'info');
  };

  const validate = () => {
    const e: typeof errors = {};
    if (!form.title.trim())       e.title = 'Title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;

    const lat = userLocation.latitude ?? currentUser?.location?.latitude;
    const lng = userLocation.longitude ?? currentUser?.location?.longitude;
    const locality = userLocation.locality || currentUser?.location?.locality || '';
    const city     = userLocation.city     || currentUser?.location?.city     || '';

    if (!lat || !lng) {
      showToast(
        'Location needed. Please allow GPS permission, or go to Profile → update your neighbourhood first.',
        'error',
      );
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title',       form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('category',    form.category);
      fd.append('condition',   form.condition);
      fd.append('latitude',    String(lat));
      fd.append('longitude',   String(lng));
      fd.append('locality',    locality);
      fd.append('city',        city);
      if (form.priceType === 'paid' && form.pricePerDay)
        fd.append('pricePerDay', form.pricePerDay);
      if (form.lendingDurationDays)
        fd.append('lendingDurationDays', form.lendingDurationDays);
      if (form.tags.trim())
        fd.append('tags', form.tags);
      files.forEach(f => fd.append('images', f));

      const token = localStorage.getItem(TOKEN_KEY);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/items`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Failed to list item');

      showToast('Your item is now listed!', 'success');
      navigate(`/resource/${data.item.id}`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Something went wrong', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-3xl font-black text-stone-900">Lend an item</h1>
          <p className="mt-1 text-stone-500">Share something useful with your neighbourhood in under 2 minutes.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Photos */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-soft">
            <h2 className="mb-3 text-sm font-bold text-stone-700">Photos (up to 5)</h2>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
              multiple className="hidden" onChange={handleFiles} />

            <div className="flex flex-wrap gap-3">
              {previews.map((src, i) => (
                <div key={i} className="relative h-24 w-24 overflow-hidden rounded-xl">
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => removeImage(i)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80">
                    <X size={12} />
                  </button>
                </div>
              ))}
              {previews.length < 5 && (
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-stone-300 text-xs text-stone-400 transition-colors hover:border-brand-400 hover:bg-brand-50 hover:text-brand-600">
                  <Upload size={20} /><span>Add photo</span>
                </button>
              )}
            </div>
          </div>

          {/* AI Assist */}
          <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-brand-700 flex items-center gap-1.5">
                  <Sparkles size={15} /> AI Item Assistant
                </p>
                <p className="mt-0.5 text-xs text-brand-600">
                  Upload a photo and let AI suggest the title, category and description.
                </p>
              </div>
              <Button type="button" size="sm" variant="secondary" loading={analyzing}
                onClick={handleAIAssist} className="flex-shrink-0">
                {analyzing ? 'Analysing…' : 'AI Assist'}
              </Button>
            </div>

            {/* AI suggestion result */}
            {aiSuggestion && (
              <div className="mt-4 rounded-xl border border-brand-300 bg-white p-4 animate-fade-in">
                <p className="text-xs font-bold text-brand-700 mb-2">
                  AI Suggestion {aiSuggestion.confidence > 0 ? `(${Math.round(aiSuggestion.confidence * 100)}% confidence)` : ''}
                </p>
                {aiSuggestion.title && <p className="text-sm"><strong>Title:</strong> {aiSuggestion.title}</p>}
                {aiSuggestion.category && <p className="text-sm"><strong>Category:</strong> {aiSuggestion.category}</p>}
                {aiSuggestion.description && <p className="text-sm"><strong>Description:</strong> {aiSuggestion.description}</p>}
                {aiSuggestion.tags.length > 0 && <p className="text-sm"><strong>Tags:</strong> {aiSuggestion.tags.join(', ')}</p>}
                {aiSuggestion.lendingTips && (
                  <p className="mt-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">
                    💡 <strong>Lending tip:</strong> {aiSuggestion.lendingTips}
                  </p>
                )}
                {aiSuggestion.disclaimer && (
                  <p className="mt-2 text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2">⚠ {aiSuggestion.disclaimer}</p>
                )}
                <div className="mt-3 flex gap-2">
                  <Button type="button" size="sm" onClick={applyAISuggestion}>Apply suggestions</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setAiSuggestion(null)}>Dismiss</Button>
                </div>
              </div>
            )}
          </div>

          {/* Item info */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-soft space-y-4">
            <h2 className="text-sm font-bold text-stone-700">Item information</h2>
            <Input label="Item name *" placeholder="e.g. Cordless Drill"
              value={form.title} onChange={e => set('title', e.target.value)} error={errors.title} />
            <Select label="Category" value={form.category} onChange={e => set('category', e.target.value as Category)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </Select>
            <Textarea label="Description *" rows={4}
              placeholder="Describe the item, brand, what it's useful for..."
              value={form.description} onChange={e => set('description', e.target.value)} error={errors.description} />
            <Select label="Condition" value={form.condition} onChange={e => set('condition', e.target.value as Condition)}>
              {CONDITIONS.map(c => <option key={c}>{c}</option>)}
            </Select>
            <Input label="Tags (comma-separated, optional)" placeholder="drill, power tool, DIY"
              value={form.tags} onChange={e => set('tags', e.target.value)} />
          </div>

          {/* Pricing */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-soft space-y-4">
            <h2 className="text-sm font-bold text-stone-700">Pricing</h2>
            <div className="flex gap-2">
              {(['free','paid'] as const).map(p => (
                <button key={p} type="button" onClick={() => set('priceType', p)}
                  className={`flex-1 rounded-xl py-2.5 text-sm font-bold capitalize transition-colors ${
                    form.priceType === p ? 'bg-brand-700 text-white shadow-brand' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}>
                  {p === 'free' ? '🎁 Free' : '💰 Paid'}
                </button>
              ))}
            </div>
            {form.priceType === 'paid' && (
              <Input label="Price per day (₹)" type="number" placeholder="50"
                value={form.pricePerDay} onChange={e => set('pricePerDay', e.target.value)} />
            )}
            <Input label="Max lending duration (days, optional)" type="number" placeholder="7"
              value={form.lendingDurationDays} onChange={e => set('lendingDurationDays', e.target.value)} />
          </div>

          <Button type="submit" size="lg" fullWidth loading={submitting}>
            {submitting ? <><Loader2 size={18} className="animate-spin" /> Listing...</> : <><CheckCircle size={18} /> List this item</>}
          </Button>
        </form>
      </div>
    </div>
  );
}
