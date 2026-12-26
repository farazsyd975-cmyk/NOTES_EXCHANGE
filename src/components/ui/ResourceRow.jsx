import { Link } from 'react-router-dom';
import { Bookmark, Download, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { Badge } from './Badge.jsx';

export function ResourceRow({
  resource,
  showSubject = true,
  showUnit = true,
}) {
  const {
    bookmarks,
    toggleBookmark,
    downloadResource,
    setPreviewResource,
    getSubject,
    getUnit,
  } = useApp();
  const isSaved = bookmarks.includes(resource.id);
  const subject = getSubject(resource.subjectId);
  const unit = resource.unitId ? getUnit(resource.subjectId, resource.unitId) : null;
  const displayCode = subject?.code || resource.subjectCode || '';
  const unitNum = unit?.number || resource.unitNumber;

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[#FCFCFC]">
      <div className="flex min-w-0 items-center gap-3">
        <FileText className="h-4 w-4 shrink-0 text-ink-muted" />
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => setPreviewResource(resource)}
            className="block truncate text-left text-sm font-medium text-ink hover:text-accent"
          >
            {resource.title}
          </button>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-secondary">
            {showSubject && displayCode && (
              subject ? (
                <Link to={`/subjects/${subject.id}`} className="font-mono hover:text-accent">
                  {displayCode}
                </Link>
              ) : (
                <span className="font-mono">{displayCode}</span>
              )
            )}
            {showUnit && unitNum && <span>Unit {unitNum}</span>}
            <Badge variant="outline" className="py-0 text-[10px]">
              {resource.format}
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => toggleBookmark(resource.id)}
          aria-label={isSaved ? 'Remove bookmark' : 'Save bookmark'}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
            isSaved
              ? 'bg-accent-soft text-accent'
              : 'text-ink-muted hover:bg-subtle hover:text-ink'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          onClick={() => downloadResource(resource)}
          aria-label="Download"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-subtle"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Download</span>
        </button>
      </div>
    </div>
  );
}
