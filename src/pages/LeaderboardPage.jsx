import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

const TABS = [
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'allTime', label: 'All-Time' },
];

export function LeaderboardPage() {
  const { user } = useApp();
  const [period, setPeriod] = useState('weekly');

  const ranked = useMemo(() => {
    const entries = [user].filter(Boolean);
    return entries.sort((a, b) => (b.points?.[period] || 0) - (a.points?.[period] || 0));
  }, [user, period]);

  return (
    <div className="container-page py-10 pb-20">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Leaderboard
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Top contributors ranked by activity and NotesCoins.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Ranking period"
          className="inline-flex rounded-md border border-line bg-subtle p-0.5"
        >
          {TABS.map((tab) => {
            const active = period === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(tab.key)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  active ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full min-w-[480px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs font-medium text-ink-secondary">
              <th className="w-16 px-4 py-2.5">Rank</th>
              <th className="px-4 py-2.5">Student</th>
              <th className="px-4 py-2.5 text-right">Contributions</th>
              <th className="px-4 py-2.5 text-right">NotesCoins</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ranked.map((person, idx) => (
              <tr key={person.id} className="hover:bg-[#FCFCFC]">
                <td className="px-4 py-3 font-mono text-xs font-medium text-ink-secondary tabular-nums">
                  {idx + 1}
                </td>
                <td className="px-4 py-3 font-medium text-ink">{person.name}</td>
                <td className="px-4 py-3 text-right text-xs text-ink-secondary tabular-nums">
                  {person.uploads + person.requestsFulfilled}
                </td>
                <td className="px-4 py-3 text-right text-sm font-medium text-ink tabular-nums">
                  {(person.notesCoins ?? 0).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-ink-muted">
        No fictional rankings are pre-populated. Rankings update automatically as students upload notes and fulfill requests.
      </p>
    </div>
  );
}
