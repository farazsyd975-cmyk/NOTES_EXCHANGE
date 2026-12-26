import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Upload } from 'lucide-react';
import { getUnitResourceCount } from '../data/mockData.js';
import { useApp } from '../context/AppContext.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ResourceRow } from '../components/ui/ResourceRow.jsx';

const STATUS_BADGE = {
  Verified: 'success',
  'Pending Verification': 'warning',
  'Needs Review': 'danger',
};

export function SubjectDetailsPage() {
  const { subjectId } = useParams();
  const { getSubject, getCourse, getSession, resources, openUploadModal } = useApp();
  const subject = getSubject(subjectId);

  const subjectResources = useMemo(
    () => resources.filter((r) => r.subjectId === subjectId),
    [resources, subjectId]
  );

  if (!subject) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-sm font-medium text-ink">Subject not found</p>
        <Button variant="secondary" size="sm" to="/explore" className="mt-4">
          Back to Explore Subjects
        </Button>
      </div>
    );
  }

  const courseObj = getCourse(subject.specialisationId);
  const sessionObj = getSession(subject.academicSessionId);

  return (
    <div className="container-page py-10 pb-20">
      <Link
        to={`/semesters/${subject.semester}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Semester {subject.semester}
      </Link>

      {/* Clean Subject Header */}
      <div className="mt-5 flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-medium text-accent">
              {subject.code}
            </span>
            <Badge variant={STATUS_BADGE[subject.verificationStatus] || 'warning'}>
              {subject.verificationStatus}
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            {subject.name || 'Subject name pending verification'}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
            <span>
              Credits: <strong className="font-medium text-ink">{subject.credits ?? 'Pending'}</strong>
            </span>
            <span>
              Semester: <strong className="font-medium text-ink">{subject.semester}</strong>
            </span>
            {courseObj && <span>Course: {courseObj.label}</span>}
            {sessionObj && <span>Session: {sessionObj.label}</span>}
          </div>
          {subject.sourceReference && (
            <p className="mt-2 text-xs text-ink-muted">
              Source: {subject.sourceReference}
            </p>
          )}
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => openUploadModal({ subjectId: subject.id })}
        >
          <Upload className="h-3.5 w-3.5" />
          Upload Notes
        </Button>
      </div>

      {/* Units Vertical List */}
      <section className="mt-8">
        <h2 className="mb-4 text-base font-semibold tracking-tight text-ink">
          Units
        </h2>

        {subject.units.length > 0 ? (
          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {subject.units.map((unit) => {
              const count = getUnitResourceCount(unit.id, resources);
              return (
                <div
                  key={unit.id}
                  className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center"
                >
                  <p className="text-sm text-ink">
                    <span className="font-medium">Unit {unit.number}</span>
                    {unit.title ? ` – ${unit.title}` : ''}
                  </p>
                  <Link
                    to={`/subjects/${subject.id}/units/${unit.id}`}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-hover"
                  >
                    View Notes{count > 0 ? ` (${count})` : ''}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg border border-line bg-surface px-5 py-8 text-center">
            <p className="text-sm text-ink">
              Unit syllabus not yet verified.
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Units will appear here once an admin adds them from the applicable LPU syllabus document.
            </p>
          </div>
        )}
      </section>

      {/* Uploaded Notes for this Subject */}
      {subjectResources.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-base font-semibold tracking-tight text-ink">
            All Notes
          </h2>
          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {subjectResources.map((resource) => (
              <ResourceRow key={resource.id} resource={resource} showSubject={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
