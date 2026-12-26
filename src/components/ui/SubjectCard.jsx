import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { Card } from './Card.jsx';
import { Badge } from './Badge.jsx';

export function SubjectCard({ subject, resourceCount = 0, showSemester = true }) {
  const { university, getCourse } = useApp();
  const courseObj = getCourse(subject.course);

  return (
    <Link to={`/subjects/${subject.id}`} className="group block h-full">
      <Card interactive className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="accent" className="font-mono text-[11px] tracking-tight tabular-nums">
              {subject.code}
            </Badge>
            {subject.course && (
              <Badge variant="outline">{courseObj?.label || subject.course}</Badge>
            )}
            {showSemester && (
              <Badge variant="outline" className="tabular-nums">
                Sem {subject.semester}
              </Badge>
            )}
          </div>
          <span className="shrink-0 text-[11px] font-medium text-ink-muted tabular-nums">
            {university.shortName}
          </span>
        </div>

        <h3 className="mt-3 text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
          {subject.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-secondary">
          {subject.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-line pt-3.5 text-xs text-ink-muted">
            <div className="flex items-center gap-3.5">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <BookOpen className="h-3.5 w-3.5" />
                {subject.units.length} units
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <FileText className="h-3.5 w-3.5" />
                {resourceCount} {resourceCount === 1 ? 'file' : 'files'}
              </span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent" />
          </div>
        </div>
      </Card>
    </Link>
  );
}
