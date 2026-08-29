import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Megaphone, Clock, CheckCircle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { needRequests } from '@/data/mockData';
import { timeAgo } from '@/services/dataService';

interface NeedForm { what: string; when: string; duration: string; description: string }
const DEFAULT: NeedForm = { what: '', when: '', duration: '1 day', description: '' };

export function NeedPage() {
  const navigate = useNavigate();
  const { showToast, addNotification, isAuthenticated } = useApp();
  const [form, setForm]       = useState<NeedForm>(DEFAULT);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState<Partial<NeedForm>>({});

  const set = (k: keyof NeedForm, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const e: Partial<NeedForm> = {};
    if (!form.what.trim()) e.what = 'Tell us what you need';
    if (!form.when.trim()) e.when = 'When do you need it?';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!isAuthenticated) { showToast('Please log in first', 'error'); navigate('/login'); return; }
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    addNotification({ type: 'request', title: 'Need posted!', body: `Your need for "${form.what}" is now visible to neighbours.` });
    showToast('Your request has been posted!', 'success');
    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-50">
          <CheckCircle size={36} className="text-brand-600" />
        </div>
        <h2 className="text-2xl font-black text-stone-900">Request posted!</h2>
        <p className="mt-2 max-w-sm text-stone-500">
          Your neighbours will be notified. You should hear back soon.
        </p>
        <div className="mt-8 flex gap-3">
          <Button onClick={() => { setSubmitted(false); setForm(DEFAULT); }} variant="outline" size="md">
            <Plus size={16} /> Post another
          </Button>
          <Button to="/explore" size="md">Explore items</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-6 flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Megaphone size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-stone-900">Post a need</h1>
            <p className="mt-0.5 text-stone-500">Tell your neighbourhood what you're looking for.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-soft space-y-4">
            <Input
              label="What do you need? *"
              placeholder="e.g. Projector for a college presentation"
              value={form.what}
              onChange={e => set('what', e.target.value)}
              error={errors.what}
            />
            <Input
              label="When do you need it? *"
              placeholder="e.g. This Saturday, Next week"
              value={form.when}
              onChange={e => set('when', e.target.value)}
              error={errors.when}
            />
            <Select
              label="How long?"
              value={form.duration}
              onChange={e => set('duration', e.target.value)}
            >
              {['A few hours','1 day','2–3 days','1 week','2+ weeks'].map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </Select>
            <Textarea
              label="Any extra details? (optional)"
              placeholder="e.g. Need it for a college presentation. Will return the same day."
              rows={3}
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </div>

          <Button type="submit" size="lg" fullWidth loading={loading}>
            <Megaphone size={16} /> Post to neighbourhood
          </Button>
        </form>

        {/* Recent community needs */}
        {needRequests.length > 0 && (
          <div className="mt-10">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-400">
              Recent requests nearby
            </h2>
            <div className="mt-4 space-y-3">
              {needRequests.map(nr => (
                <div key={nr.id} className="rounded-2xl border border-stone-100 bg-white p-4 shadow-soft">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-stone-900 truncate">{nr.what}</p>
                      <div className="mt-1 flex items-center gap-3 text-xs text-stone-400">
                        <span className="flex items-center gap-1"><Clock size={11}/> {nr.when}</span>
                        <span>{nr.duration}</span>
                      </div>
                      {nr.description && (
                        <p className="mt-1.5 text-xs text-stone-500 leading-relaxed line-clamp-2">{nr.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
                    <p className="text-xs text-stone-400">
                      by <span className="font-semibold text-stone-600">{nr.postedBy}</span>
                    </p>
                    <p className="text-xs text-stone-400">{timeAgo(nr.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
