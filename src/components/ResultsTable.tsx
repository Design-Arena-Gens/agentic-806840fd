'use client';

import { StartupProfile } from '@/lib/types';
import { format } from 'date-fns';

interface ResultsTableProps {
  results: StartupProfile[];
  loading: boolean;
}

function formatDate(value?: string) {
  if (!value) return 'Unknown';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.valueOf())) return 'Unknown';
  return format(parsed, 'MMM d, yyyy');
}

export function ResultsTable({ results, loading }: ResultsTableProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 text-center text-sm text-slate-400">
        Running multi-agent workflow… this can take a minute while we enrich LinkedIn profiles
        and crawl company sites.
      </div>
    );
  }

  if (!results.length) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 text-center text-sm text-slate-400">
        No startups discovered yet. Pick a start date and run the scout.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
      <table className="min-w-full divide-y divide-slate-800 text-sm">
        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-4 py-3 text-left">Startup</th>
            <th className="px-4 py-3 text-left">Source Story</th>
            <th className="px-4 py-3 text-left">Website</th>
            <th className="px-4 py-3 text-left">Founder</th>
            <th className="px-4 py-3 text-left">Email</th>
            <th className="px-4 py-3 text-left">Published</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {results.map((item) => (
            <tr key={`${item.sourceId}-${item.storyUrl}`} className="hover:bg-slate-900/60">
              <td className="px-4 py-3 align-top">
                <div className="font-medium text-slate-100">{item.startupName}</div>
                <div className="text-xs text-slate-400">{item.sourceLabel}</div>
              </td>
              <td className="px-4 py-3 align-top">
                <a href={item.storyUrl} target="_blank" rel="noopener noreferrer">
                  {item.storyTitle}
                </a>
              </td>
              <td className="px-4 py-3 align-top">
                {item.website ? (
                  <a href={item.website} target="_blank" rel="noopener noreferrer">
                    {item.website.replace(/^https?:\/\//, '')}
                  </a>
                ) : (
                  <span className="text-slate-500">Not found</span>
                )}
              </td>
              <td className="px-4 py-3 align-top">
                {item.founderLinkedIn ? (
                  <a href={item.founderLinkedIn} target="_blank" rel="noopener noreferrer">
                    {item.founderName ?? 'LinkedIn Profile'}
                  </a>
                ) : (
                  <span className="text-slate-500">Not resolved</span>
                )}
              </td>
              <td className="px-4 py-3 align-top">
                {item.contactEmail ?? <span className="text-slate-500">Not located</span>}
              </td>
              <td className="px-4 py-3 align-top">{formatDate(item.publishedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
