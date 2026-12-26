import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { SEMESTERS } from '../data/mockData.js';
import { useApp } from '../context/AppContext.jsx';
import { ResourceRow } from '../components/ui/ResourceRow.jsx';
import { Badge } from '../components/ui/Badge.jsx';

export function LandingPage() {
  const { university, subjects, resources, requests, getCourse, getSubject } = useApp();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return subjects
      .filter(
        (s) =>
          s.code.toLowerCase().includes(q) ||
          (s.name || '').toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [query, subjects]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  const recentResources = useMemo(() => resources.slice(0, 4), [resources]);

  // Only verified subjects appear as official curriculum entries on the homepage
  const popularSubjects = useMemo(
    () =>
      subjects
        .filter((s) => s.verificationStatus === 'Verified')
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
        .slice(0, 4),
    [subjects]
  );

  const recentRequests = useMemo(() => requests.slice(0, 3), [requests]);

  return (
    <div className="container-page pb-20">
      {/* Hero */}
      <section className="mx-auto max-w-2xl py-20 text-center sm:py-24">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
          {university.name} ({university.shortName})
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-[40px] sm:leading-[1.15]">
          Your LPU Academic Resources, All in One Place.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-secondary">
          Discover, share and exchange notes, previous-year papers and study materials with fellow LPU students.
        </p>

        {/* Single Prominent Search Bar */}
        <form onSubmit={handleSearch} className="relative mx-auto mt-8 max-w-lg">
          <div className="flex items-center rounded-lg border border-line-strong bg-surface px-3 transition-colors focus-within:border-accent">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => window.setTimeout(() => setFocused(false), 160)}
              placeholder="Search subject code or name (e.g. CSE205)"
              aria-label="Search subjects"
              className="h-11 flex-1 bg-transparent px-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-0"
            />
            <button
              type="submit"
              className="rounded-md bg-accent px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
            >
              Search
            </button>
          </div>

          {focused && query.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full z-20 mt-1.5 overflow-hidden rounded-lg border border-line bg-surface text-left shadow-popover">
              {searchMatches.length > 0 ? (
                <ul className="divide-y divide-line">
                  {searchMatches.map((s) => (
                    <li key={s.id}>
                      <Link
                        to={`/subjects/${s.id}`}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-subtle/60"
                      >
                        <div className="min-w-0 truncate">
                          <span className="mr-2.5 font-mono text-xs font-medium text-accent">
                            {s.code}
                          </span>
                          <span className="text-ink">
                            {s.name || 'Name pending verification'}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs text-ink-secondary tabular-nums">
                          Sem {s.semester}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-3 text-xs text-ink-secondary">
                  No subjects found for &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>
          )}
        </form>
      </section>

      {/* Browse by Semester (1–8) */}
      <section className="border-t border-line py-12">
        <div className="mb-5 flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Browse by Semester
          </h2>
          <Link to="/semesters" className="text-xs font-medium text-accent hover:text-accent-hover">
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SEMESTERS.map((sem) => (
            <Link
              key={sem.id}
              to={`/semesters/${sem.number}`}
              className="group flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-3.5 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-[#FCFCFC]"
            >
              <span>{sem.label}</span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent" />
            </Link>
          ))}
        </div>
      </section>

      {/* Recently Uploaded Notes (max 4) */}
      <section className="border-t border-line py-12">
        <div className="mb-5 flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Recently Uploaded Notes
          </h2>
          <Link to="/explore" className="text-xs font-medium text-accent hover:text-accent-hover">
            Explore subjects
          </Link>
        </div>

        {recentResources.length > 0 ? (
          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {recentResources.map((resource) => (
              <ResourceRow key={resource.id} resource={resource} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-line bg-surface px-5 py-8 text-center text-sm text-ink-secondary">
            No notes uploaded yet.
          </p>
        )}
      </section>

      {/* Popular Subjects (max 4) */}
      <section className="border-t border-line py-12">
        <div className="mb-5 flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Popular Subjects
          </h2>
          <Link to="/explore" className="text-xs font-medium text-accent hover:text-accent-hover">
            Browse catalog
          </Link>
        </div>

        {popularSubjects.length > 0 ? (
          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {popularSubjects.map((s) => {
              const unitLen = s.units.length || s.unitCount || 0;
              const spec = getCourse(s.specialisationId);
              return (
                <Link
                  key={s.id}
                  to={`/subjects/${s.id}`}
                  className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#FCFCFC]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="w-20 shrink-0 font-mono text-xs font-medium text-accent">
                      {s.code}
                    </span>
                    <span className="truncate text-sm font-medium text-ink">
                      {s.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-4 text-xs text-ink-secondary">
                    <span className="hidden sm:inline">{spec?.label}</span>
                    <span className="tabular-nums">Sem {s.semester}</span>
                    <span className="hidden tabular-nums sm:inline">{unitLen} Units</span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-line bg-surface px-5 py-7 text-center sm:flex-row sm:text-left">
            <p className="text-sm text-ink-secondary">
              No verified curriculum subjects published yet. Import and verify official syllabus data to populate this list.
            </p>
            <Link
              to="/admin/dataset"
              className="shrink-0 text-xs font-medium text-accent hover:text-accent-hover"
            >
              Dataset Management →
            </Link>
          </div>
        )}
      </section>

      {/* Small Request Portal Preview */}
      <section className="border-t border-line py-12">
        <div className="mb-5 flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Request Portal
          </h2>
          <Link to="/requests" className="text-xs font-medium text-accent hover:text-accent-hover">
            Open portal
          </Link>
        </div>

        {recentRequests.length > 0 ? (
          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {recentRequests.map((req) => {
              const subj = getSubject(req.subjectId);
              const code = subj?.code || req.subjectCode;
              return (
                <Link
                  key={req.id}
                  to="/requests"
                  className="flex items-center justify-between gap-4 px-5 py-3 text-sm transition-colors hover:bg-[#FCFCFC]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="shrink-0 font-mono text-xs font-medium text-accent">
                      {code}
                    </span>
                    <span className="truncate text-ink">{req.title}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs text-ink-secondary">
                    <span className="tabular-nums">Unit {req.unitNumber}</span>
                    <Badge variant={req.status === 'Fulfilled' ? 'success' : 'outline'}>
                      {req.status}
                    </Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-5 py-6 text-sm text-ink-secondary">
            <span>Need specific notes? Post a request for your subject and unit.</span>
            <Link to="/requests" className="shrink-0 text-xs font-medium text-accent hover:text-accent-hover">
              Create request →
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
