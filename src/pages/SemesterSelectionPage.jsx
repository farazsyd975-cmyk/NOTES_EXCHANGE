import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import { SEMESTERS, getSemesterById } from '../data/mockData.js';
import { useApp } from '../context/AppContext.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { SearchInput, Select } from '../components/ui/Input.jsx';

const STATUS_BADGE = {
  Verified: 'success',
  'Pending Verification': 'warning',
  'Needs Review': 'danger',
};

export function SemesterSelectionPage() {
  const { semesterId } = useParams();
  const { courses, subjects, getCourse, openCreateSubjectModal } = useApp();
  const [courseFilter, setCourseFilter] = useState(courses[0]?.id || 'all');
  const [query, setQuery] = useState('');
  const [showPending, setShowPending] = useState(true);

  const activeSemester = semesterId ? getSemesterById(semesterId) : null;
  const activeCourse = courseFilter !== 'all' ? getCourse(courseFilter) : null;

  const semesterSubjects = useMemo(() => {
    if (!activeSemester) return [];
    const q = query.trim().toLowerCase();
    return subjects
      .filter((s) => {
        if (s.semester !== activeSemester.number) return false;
        if (!showPending && s.verificationStatus !== 'Verified') return false;
        if (courseFilter !== 'all' && s.specialisationId !== courseFilter) return false;
        if (q) {
          return (
            s.code.toLowerCase().includes(q) ||
            (s.name || '').toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [activeSemester, subjects, courseFilter, query, showPending]);

  const handleCreate = (semNumber = 1) => {
    openCreateSubjectModal({
      specialisationId: courseFilter !== 'all' ? courseFilter : courses[0]?.id || 'cse',
      semester: semNumber,
    });
  };

  if (activeSemester) {
    return (
      <div className="container-page py-10 pb-20">
        <Link
          to="/semesters"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Semesters
        </Link>

        <div className="mt-5 flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              {activeSemester.label}
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Course: {activeCourse ? activeCourse.label : 'All Courses'}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleCreate(activeSemester.number)}
          >
            <Plus className="h-3.5 w-3.5" />
            Create Subject
          </Button>
        </div>

        {/* Search & Course filter */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <SearchInput
              placeholder="Search subject code or name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Select
            aria-label="Course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="all">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
          <button
            type="button"
            onClick={() => setShowPending((p) => !p)}
            className="text-left text-xs font-medium text-accent hover:text-accent-hover sm:text-right whitespace-nowrap"
          >
            {showPending ? 'Verified only' : 'Include pending'}
          </button>
        </div>

        {/* Subject List */}
        <div className="mt-5 overflow-hidden rounded-lg border border-line bg-surface">
          {semesterSubjects.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-ink">
                No subjects listed for {activeSemester.label}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                No fictional entries are pre-filled. Add a subject for verification or import an official syllabus dataset.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleCreate(activeSemester.number)}
                >
                  Create Subject
                </Button>
                <Button variant="ghost" size="sm" to="/admin/dataset">
                  Dataset Management
                </Button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {semesterSubjects.map((subject) => {
                const unitCount = subject.units.length || subject.unitCount || 0;
                return (
                  <Link
                    key={subject.id}
                    to={`/subjects/${subject.id}`}
                    className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#FCFCFC]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-accent">
                          {subject.code}
                        </span>
                        {subject.verificationStatus !== 'Verified' && (
                          <Badge variant={STATUS_BADGE[subject.verificationStatus] || 'warning'}>
                            {subject.verificationStatus}
                          </Badge>
                        )}
                      </div>
                      <p
                        className={`mt-1 text-sm font-medium ${
                          subject.name ? 'text-ink' : 'italic text-ink-muted'
                        }`}
                      >
                        {subject.name || 'Subject name pending verification'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4 text-xs text-ink-secondary">
                      <span className="tabular-nums">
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

  // Semesters 1–8 index
  return (
    <div className="container-page py-10 pb-20">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Semesters</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Select a semester from 1 to 8 to view available subjects.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Select
            aria-label="Filter by course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="all">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
          <Button variant="secondary" size="sm" onClick={() => handleCreate(1)}>
            <Plus className="h-3.5 w-3.5" />
            Create Subject
          </Button>
        </div>
      </div>

      <div className="mt-6 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {SEMESTERS.map((sem) => {
          const verifiedCount = subjects.filter(
            (s) =>
              s.semester === sem.number &&
              s.verificationStatus === 'Verified' &&
              (courseFilter === 'all' || s.specialisationId === courseFilter)
          ).length;
          return (
            <Link
              key={sem.id}
              to={`/semesters/${sem.number}`}
              className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#FCFCFC]"
            >
              <div className="flex items-center gap-4">
                <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                  0{sem.number}
                </span>
                <span className="text-sm font-medium text-ink">{sem.label}</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-ink-secondary">
                <span className="tabular-nums">
                  {verifiedCount} verified
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
