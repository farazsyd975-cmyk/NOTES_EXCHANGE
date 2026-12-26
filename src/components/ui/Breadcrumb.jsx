import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-line-strong" />}
            {isLast || !item.to ? (
              <span className={isLast ? 'font-medium text-ink' : 'text-ink-muted'}>
                {item.label}
              </span>
            ) : (
              <Link to={item.to} className="transition-colors hover:text-accent">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
