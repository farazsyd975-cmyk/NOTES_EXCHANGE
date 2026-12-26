import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { SEMESTERS } from '../data/mockData.js';
import { useApp } from '../context/AppContext.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { SearchInput, Select } from '../components/ui/Input.jsx';

const STATUS_BADGE = {
  Verified: 'success',
  'Pending Verification': 'warning',
  'Needs Review': 'danger',
};

export function ExploreSubjectsPage() {
  const { courses, subjects, openCreateSubjectModal } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(
    searchParams.get('q') || searchParams.get('code') || searchParams.get('name') || ''
  );
  const [courseFilter, setCourseFilter] = useState(searchParams.get('course') || 'all');
  const [semesterFilter, setSemesterFilter] = useState(
    searchParams.get('semester') || 'all'
  );
  const [showPending, setShowPending] = useState(false);

  const updateParam = (key, value, setter) => {
    setter(value);
    const next = new URLSearchParams(searchParams);
    if (value === 'all' || value === '') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects
      .filter((s) => {
        if (!showPending && s.verificationStatus !== 'Verified') return false;
        if (courseFilter !== 'all' && s.specialisationId !== courseFilter) return false;
        if (semesterFilter !== 'all' && s.semester !== Number(semesterFilter)) return false;
        if (q) {
          return (
            s.code.toLowerCase().includes(q) ||
            (s.name || '').toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a.semester - b.semester || a.code.localeCompare(b.code));
  }, [subjects, query, courseFilter, semesterFilter, showPending]);

  const pendingCount = useMemo(
    () => subjects.filter((s) => s.verificationStatus !== 'Verified').length,
    [subjects]
  );

  const handleOpenCreate = () => {
    openCreateSubjectModal({
      specialisationId: courseFilter !== 'all' ? courseFilter : courses[0]?.id || 'cse',
      semester: semesterFilter !== 'all' ? Number(semesterFilter) : 1,
    });
  };

  return (
    <div className="container-page py-10 pb-20">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Explore Subjects
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Search verified curriculum subjects by code or name.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleOpenCreate}>
          <Plus className="h-3.5 w-3.5" />
          Create Subject
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <SearchInput
            placeholder="Search subject code or subject name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search subject code or subject name"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter by course"
            value={courseFilter}
            onChange={(e) => updateParam('course', e.target.value, setCourseFilter)}
          >
            <option value="all">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by semester"
            value={semesterFilter}
            onChange={(e) => updateParam('semester', e.target.value, setSemesterFilter)}
          >
            <option value="all">All Semesters</option>
            {SEMESTERS.map((sem) => (
              <option key={sem.id} value={String(sem.number)}>
                {sem.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Verification Scope Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
        <span className="tabular-nums">
          {filteredSubjects.length} {filteredSubjects.length === 1 ? 'subject' : 'subjects'}
          {!showPending ? ' verified' : ' total'}
        </span>
        {pendingCount > 0 && (
          <button
            type="button"
            onClick={() => setShowPending((p) => !p)}
            className="font-medium text-accent hover:text-accent-hover"
          >
            {showPending
              ? 'Show verified only'
              : `Include ${pendingCount} pending verification`}
          </button>
        )}
      </div>

      {/* Clean Minimal List Layout */}
      <div className="mt-3 overflow-hidden rounded-lg border border-line bg-surface">
        {filteredSubjects.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-ink">
              {showPending
                ? 'No subjects match your filters'
                : 'No verified curriculum subjects published yet'}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              {showPending
                ? 'Adjust your search or submit a subject for verification.'
                : 'Import official curriculum data in Dataset Management or inspect pending entries.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {!showPending && pendingCount > 0 && (
                <Button variant="secondary" size="sm" onClick={() => setShowPending(true)}>
                  View pending ({pendingCount})
                </Button>
              )}
              <Button variant="ghost" size="sm" to="/admin/dataset">
                Dataset Management
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {filteredSubjects.map((subject) => {
              const unitCount = subject.units.length || subject.unitCount || 0;
              return (
                <Link
                  key={subject.id}
                  to={`/subjects/${subject.id}`}
                  className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#FCFCFC]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="w-20 shrink-0 font-mono text-xs font-medium text-accent">
                      {subject.code}
                    </span>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`truncate text-sm font-medium ${
                          subject.name ? 'text-ink' : 'italic text-ink-muted'
                        }`}
                      >
                        {subject.name || 'Subject name pending verification'}
                      </span>
                      {subject.verificationStatus !== 'Verified' && (
                        <Badge
                          variant={STATUS_BADGE[subject.verificationStatus] || 'warning'}
                          className="hidden sm:inline-flex"
                        >
                          {subject.verificationStatus}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-5 text-xs text-ink-secondary">
                    <span className="tabular-nums">Sem {subject.semester}</span>
                    <span className="hidden w-16 text-right tabular-nums sm:inline">
                      {unitCount} {unitCount === 1 ? 'Unit' : 'Units'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
