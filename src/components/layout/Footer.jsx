import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';

export function Footer() {
  const { university } = useApp();

  return (
    <footer className="mt-auto border-t border-line bg-canvas">
      <div className="container-page flex flex-col items-start justify-between gap-4 py-8 text-xs text-ink-secondary sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium text-ink">NotesExchange</span>
          <span aria-hidden="true">·</span>
          <span>{university.name} ({university.shortName})</span>
        </div>

        <nav className="flex flex-wrap items-center gap-5">
          <Link to="/explore" className="hover:text-ink">
            Explore
          </Link>
          <Link to="/semesters" className="hover:text-ink">
            Semesters
          </Link>
          <Link to="/requests" className="hover:text-ink">
            Requests
          </Link>
          <Link to="/leaderboard" className="hover:text-ink">
            Leaderboard
          </Link>
          <Link to="/admin/dataset" className="hover:text-ink">
            Dataset Management
          </Link>
        </nav>
      </div>
    </footer>
  );
}
