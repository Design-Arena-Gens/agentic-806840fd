'use client';

import { useCallback, useMemo, useState } from 'react';
import { formatISO, subDays } from 'date-fns';
import { DEFAULT_SOURCES } from '@/lib/sources';
import { AgentRunResponse, SourceDefinition, StartupProfile } from '@/lib/types';
import { SourceManager } from '@/components/SourceManager';
import { SourceCreator } from '@/components/SourceCreator';
import { ResultsTable } from '@/components/ResultsTable';

const isoForInput = (date: Date) => formatISO(date, { representation: 'date' });

export default function Home() {
  const [sources, setSources] = useState<SourceDefinition[]>(DEFAULT_SOURCES);
  const [startDate, setStartDate] = useState<string>(isoForInput(subDays(new Date(), 7)));
  const [keywordText, setKeywordText] = useState<string>('AI, fintech, deep tech');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<StartupProfile[]>([]);
  const [lastRunMeta, setLastRunMeta] = useState<AgentRunResponse['meta'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const keywords = useMemo(
    () =>
      keywordText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    [keywordText]
  );

  const handleRemoveSource = useCallback((id: string) => {
    setSources((prev) => prev.filter((source) => source.id !== id));
  }, []);

  const handleAddSource = useCallback((source: SourceDefinition) => {
    setSources((prev) => {
      const exists = prev.some((item) => item.id === source.id);
      if (exists) {
        return prev.map((item) => (item.id === source.id ? source : item));
      }
      return [...prev, source];
    });
  }, []);

  const handleRun = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate,
          sources,
          keywords
        })
      });

      if (!response.ok) {
        const payload = await response.json();
        const detail = payload?.error?.formErrors?.join(' ') ?? payload?.error ?? 'Unknown error';
        throw new Error(detail);
      }

      const payload = (await response.json()) as AgentRunResponse;
      setResults(payload.results);
      setLastRunMeta(payload.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run discovery');
    } finally {
      setLoading(false);
    }
  }, [keywords, sources, startDate]);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold text-slate-100">SEA Startup Scout</h1>
        <p className="max-w-3xl text-sm text-slate-400">
          Orchestrate AI agents to discover newly announced startups across Southeast Asia. Define
          the publication window, manage your media sources, and let the workflow enrich each
          company with LinkedIn founders and contact details.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="text-lg font-semibold">Run Parameters</h2>
            <div className="mt-4 grid gap-4">
              <label className="text-xs uppercase tracking-wide text-slate-400">
                Start date (published on or after)
                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </label>

              <label className="text-xs uppercase tracking-wide text-slate-400">
                Focus keywords (comma separated)
                <input
                  value={keywordText}
                  onChange={(event) => setKeywordText(event.target.value)}
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                  placeholder="AI, fintech, deep tech"
                />
              </label>

              <button
                onClick={handleRun}
                disabled={loading || sources.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              >
                {loading ? 'Running Workflow…' : 'Run Discovery Agents'}
              </button>
              {error ? <p className="text-sm text-rose-400">{error}</p> : null}
              {lastRunMeta ? (
                <p className="text-xs text-slate-500">
                  Last run processed {lastRunMeta.storyCount} stories across {lastRunMeta.sourceCount}
                  {lastRunMeta.sourceCount === 1 ? ' source' : ' sources'}.
                </p>
              ) : null}
            </div>
          </div>

          <SourceManager sources={sources} onRemove={handleRemoveSource} />
        </div>

        <div className="space-y-6">
          <SourceCreator onAdd={handleAddSource} />
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs text-slate-400">
            <h3 className="text-sm font-semibold text-slate-200">Workflow Overview</h3>
            <ol className="mt-3 space-y-2 list-decimal pl-4">
              <li>Fetch latest articles from the selected RSS sources.</li>
              <li>Extract likely startup names and company domains.</li>
              <li>
                Optionally query SerpAPI (if `SERPAPI_KEY` is set) for founder LinkedIn profiles.
              </li>
              <li>Visit company websites to capture contact emails when available.</li>
              <li>Present a consolidated table ready for outreach or CRM import.</li>
            </ol>
          </div>
        </div>
      </section>

      <section>
        <ResultsTable results={results} loading={loading} />
      </section>
    </main>
  );
}
