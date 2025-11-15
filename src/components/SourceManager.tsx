'use client';

import { useMemo } from 'react';
import { SourceDefinition } from '@/lib/types';

interface SourceManagerProps {
  sources: SourceDefinition[];
  onRemove: (id: string) => void;
}

export function SourceManager({ sources, onRemove }: SourceManagerProps) {
  const sorted = useMemo(
    () => [...sources].sort((a, b) => a.label.localeCompare(b.label)),
    [sources]
  );

  return (
    <div className="bg-slate-900/70 rounded-xl border border-slate-800 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Active Sources</h2>
        <span className="text-sm text-slate-400">{sorted.length} total</span>
      </div>
      <ul className="space-y-3">
        {sorted.map((source) => (
          <li
            key={source.id}
            className="flex items-start justify-between gap-4 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-3"
          >
            <div>
              <p className="font-medium">{source.label}</p>
              <p className="text-xs text-slate-400">{source.config.url}</p>
              {source.description ? (
                <p className="text-xs text-slate-500 mt-1">{source.description}</p>
              ) : null}
            </div>
            <button
              onClick={() => onRemove(source.id)}
              className="text-xs text-rose-400 hover:text-rose-300"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
