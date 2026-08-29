import { Sparkles, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { getRecommendations, type AIRecommendation } from '@/services/aiService';
import { Button } from '@/components/ui/Button';
import { useNavigate } from 'react-router-dom';

const examples = [
  "I'm moving to a new house and need some things for cleaning and packing.",
  "I'm planning a birthday party this weekend.",
  "I need to paint my living room walls.",
  "I'm going camping next week.",
];

export function AIRecommendationBox() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIRecommendation | null>(null);
  const navigate = useNavigate();

  const handleAnalyze = async (text: string) => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    const rec = await getRecommendations(text);
    setResult(rec);
    setLoading(false);
  };

  const handleExample = (example: string) => {
    setQuery(example);
    handleAnalyze(example);
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-brand-600" />
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Smart recommendations
        </span>
      </div>

      <h2 className="mt-2 text-xl font-bold text-stone-900 sm:text-2xl">
        Tell Neighbourly what you need
      </h2>
      <p className="mt-1 text-sm text-stone-500">
        Describe what you're planning, and we'll suggest items your neighbours have shared nearby.
      </p>

      <div className="mt-4">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="I'm moving to a new house and need some things for cleaning and packing..."
          className="w-full resize-none rounded-lg border border-stone-300 bg-cream-50 px-4 py-3 text-sm text-stone-800 placeholder:text-stone-400 transition-all focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
          rows={3}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {examples.slice(0, 2).map((ex) => (
              <button
                key={ex}
                onClick={() => handleExample(ex)}
                className="rounded-full border border-stone-200 bg-cream-50 px-3 py-1.5 text-xs font-medium text-stone-500 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600"
              >
                {ex.length > 40 ? ex.slice(0, 40) + '...' : ex}
              </button>
            ))}
          </div>
          <Button
            onClick={() => handleAnalyze(query)}
            disabled={loading || !query.trim()}
            variant="primary"
            size="md"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Thinking...
              </>
            ) : (
              'Get suggestions'
            )}
          </Button>
        </div>
      </div>

      {result && (
        <div className="mt-5 animate-fade-in rounded-lg border border-brand-200 bg-brand-50/50 p-4">
          <h3 className="text-sm font-bold text-stone-900">Neighbourly suggests</h3>
          <p className="mt-1 text-sm text-stone-500">{result.summary}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {result.items.map((item) => (
              <span
                key={item}
                className="inline-flex items-center rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-stone-800 shadow-soft"
              >
                {item}
              </span>
            ))}
          </div>
          <Button
            onClick={() => navigate('/explore')}
            variant="secondary"
            size="md"
            className="mt-4"
          >
            Find these nearby
          </Button>
        </div>
      )}
    </div>
  );
}
