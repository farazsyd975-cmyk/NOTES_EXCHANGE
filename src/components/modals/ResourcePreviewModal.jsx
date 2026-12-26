import { Link } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  HardDrive,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { getContributorById } from '../../data/mockData.js';
import { Modal } from '../ui/Modal.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';

export function ResourcePreviewModal() {
  const {
    university,
    previewResource,
    setPreviewResource,
    bookmarks,
    toggleBookmark,
    downloadResource,
    getCourse,
    getSubject,
    getUnit,
  } = useApp();

  if (!previewResource) return null;

  const subject = getSubject(previewResource.subjectId);
  const unit = getUnit(previewResource.subjectId, previewResource.unitId);
  const courseObj = subject ? getCourse(subject.course) : null;
  const uploader = getContributorById(previewResource.uploaderId);
  const uploaderName = previewResource.uploaderName || uploader?.name || 'Student';
  const isSaved = bookmarks.includes(previewResource.id);

  return (
    <Modal
      isOpen={Boolean(previewResource)}
      onClose={() => setPreviewResource(null)}
      title={previewResource.title}
      subtitle={`${university.shortName} · ${courseObj ? `${courseObj.label} · ` : ''}${subject?.code || previewResource.subjectCode || ''}${subject?.name ? ` · ${subject.name}` : ''}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{previewResource.type}</Badge>
          <Badge variant="outline">{previewResource.format}</Badge>
          {previewResource.verified && (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" />
              Peer Verified
            </Badge>
          )}
        </div>

        {/* Simulated document preview frame */}
        <div className="rounded-lg border border-line bg-subtle p-5">
          <div className="mb-3 flex items-center justify-between text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
              <FileText className="h-3.5 w-3.5" />
              Document Summary Preview
            </span>
            <span className="tabular-nums">{previewResource.pages ? `${previewResource.pages} pages` : previewResource.format}</span>
          </div>
          {previewResource.summary && (
            <p className="text-sm leading-relaxed text-ink-secondary">
              {previewResource.summary}
            </p>
          )}
          {unit && unit.title && (
            <div className="mt-3 border-t border-line pt-3">
              <p className="text-xs font-medium text-ink-secondary">
                Unit {unit.number} — {unit.title}
              </p>
            </div>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-surface p-3">
            <dt className="flex items-center gap-1 text-ink-muted">
              <User className="h-3.5 w-3.5" />
              Uploaded by
            </dt>
            <dd className="mt-1 font-medium text-ink">{uploaderName}</dd>
          </div>
          <div className="rounded-lg border border-line bg-surface p-3">
            <dt className="flex items-center gap-1 text-ink-muted">
              <Calendar className="h-3.5 w-3.5" />
              Upload date
            </dt>
            <dd className="mt-1 font-medium text-ink tabular-nums">
              {previewResource.uploadDate}
            </dd>
          </div>
          <div className="col-span-2 rounded-lg border border-line bg-surface p-3 sm:col-span-1">
            <dt className="flex items-center gap-1 text-ink-muted">
              <HardDrive className="h-3.5 w-3.5" />
              File info
            </dt>
            <dd className="mt-1 font-medium text-ink tabular-nums">
              {previewResource.size} · {previewResource.downloads} dl
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
          {subject && unit ? (
            <Button
              variant="ghost"
              size="sm"
              to={`/subjects/${subject.id}/units/${unit.id}`}
              onClick={() => setPreviewResource(null)}
            >
              Open Unit {unit.number}
            </Button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <Button
              variant={isSaved ? 'subtle' : 'secondary'}
              size="sm"
              onClick={() => toggleBookmark(previewResource.id)}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                fill={isSaved ? 'currentColor' : 'none'}
              />
              {isSaved ? 'Saved' : 'Save'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => downloadResource(previewResource)}
            >
              <Download className="h-3.5 w-3.5" />
              Download File
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
