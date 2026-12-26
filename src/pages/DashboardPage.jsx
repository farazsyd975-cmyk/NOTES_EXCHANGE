import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Database, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ResourceRow } from '../components/ui/ResourceRow.jsx';

export function DashboardPage() {
  const {
    university,
    user,
    resources,
    requests,
    bookmarks,
    getCourse,
    openUploadModal,
  } = useApp();

  const myUploads = useMemo(
    () => resources.filter((r) => r.uploaderId === user.id),
    [resources, user.id]
  );
  const savedResources = useMemo(
    () => resources.filter((r) => bookmarks.includes(r.id)),
    [resources, bookmarks]
  );
  const activeRequests = useMemo(
    () => requests.filter((r) => r.status !== 'Fulfilled'),
    [requests]
  );
  const userCourse = getCourse(user.specialisationId || user.course);

  return (
    <div className="container-page py-10 pb-20">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {user.name} · {university.shortName} · {userCourse?.label || 'B.Tech'} · Semester {user.semester}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" to="/admin/dataset">
            <Database className="h-3.5 w-3.5" />
            Dataset Management
          </Button>
          <Button variant="primary" size="sm" onClick={() => openUploadModal()}>
            <Upload className="h-3.5 w-3.5" />
            Upload Notes
          </Button>
        </div>
      </div>

      {/* Minimal inline summary */}
      <div className="mt-6 flex flex-wrap gap-x-10 gap-y-4 text-sm">
        <div>
          <p className="text-xs text-ink-secondary">Uploads</p>
          <p className="mt-0.5 text-lg font-semibold text-ink tabular-nums">{myUploads.length}</p>
        </div>
        <div>
          <p className="text-xs text-ink-secondary">Saved Notes</p>
          <p className="mt-0.5 text-lg font-semibold text-ink tabular-nums">{savedResources.length}</p>
        </div>
        <div>
          <p className="text-xs text-ink-secondary">Open Requests</p>
          <p className="mt-0.5 text-lg font-semibold text-ink tabular-nums">{activeRequests.length}</p>
        </div>
        <div>
          <p className="text-xs text-ink-secondary">NotesCoins</p>
          <p className="mt-0.5 text-lg font-semibold text-ink tabular-nums">{user.notesCoins ?? 0}</p>
        </div>
      </div>

      <div className="mt-10 space-y-10">
        <section>
          <h2 className="mb-3 text-base font-semibold tracking-tight text-ink">
            My Uploads
          </h2>
          {myUploads.length > 0 ? (
            <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {myUploads.map((resource) => (
                <ResourceRow key={resource.id} resource={resource} />
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-line bg-surface px-5 py-7 text-sm text-ink-secondary">
              You have not uploaded any notes yet.
            </p>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-base font-semibold tracking-tight text-ink">
              Saved Notes
            </h2>
            <Link to="/explore" className="text-xs font-medium text-accent hover:text-accent-hover">
              Explore subjects
            </Link>
          </div>
          {savedResources.length > 0 ? (
            <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {savedResources.map((resource) => (
                <ResourceRow key={resource.id} resource={resource} />
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-line bg-surface px-5 py-7 text-sm text-ink-secondary">
              No saved notes yet.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
