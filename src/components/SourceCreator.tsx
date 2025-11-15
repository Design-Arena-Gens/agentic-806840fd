'use client';

import { FormEvent, useState } from 'react';
import { ensureUniqueSourceId } from '@/lib/sources';
import { SourceDefinition } from '@/lib/types';

interface SourceCreatorProps {
  onAdd: (source: SourceDefinition) => void;
}

export function SourceCreator({ onAdd }: SourceCreatorProps) {
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setLabel('');
    setUrl('');
    setDescription('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      const parsedUrl = new URL(url);
      if (!label.trim()) {
        throw new Error('Label is required');
      }
      const source: SourceDefinition = {
        id: ensureUniqueSourceId(label),
        label: label.trim(),
        description: description.trim() || undefined,
        type: 'rss',
        config: {
          url: parsedUrl.toString()
        }
      };
      onAdd(source);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add source');
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900/70 rounded-xl border border-slate-800 p-4 space-y-3"
    >
      <div>
        <h2 className="text-lg font-semibold">Add RSS Source</h2>
        <p className="text-sm text-slate-400">
          Provide an RSS or Atom feed for a publication. You can remove it later if it
          becomes noisy.
        </p>
      </div>
      <div className="grid gap-2">
        <label className="text-xs uppercase tracking-wide text-slate-400">
          Source Name
          <input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            placeholder="TechCrunch SEA Feed"
            required
          />
        </label>
      </div>
      <div className="grid gap-2">
        <label className="text-xs uppercase tracking-wide text-slate-400">
          Feed URL
          <input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            placeholder="https://example.com/rss"
            required
            type="url"
          />
        </label>
      </div>
      <div className="grid gap-2">
        <label className="text-xs uppercase tracking-wide text-slate-400">
          Optional Notes
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            placeholder="Coverage cadence, sectors, etc."
          />
        </label>
      </div>
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded bg-sky-500 px-3 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400"
      >
        Add Source
      </button>
    </form>
  );
}
