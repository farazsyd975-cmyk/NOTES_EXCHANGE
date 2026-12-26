import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Button } from '../components/ui/Button.jsx';

export function NotFoundPage() {
  return (
    <div className="container-page py-20">
      <EmptyState
        title="Page not found"
        description="The page you requested could not be located in NotesExchange."
        action={
          <div className="flex gap-2">
            <Button variant="primary" size="sm" to="/">
              Return Home
            </Button>
            <Button variant="secondary" size="sm" to="/explore">
              Explore Subjects
            </Button>
          </div>
        }
      />
    </div>
  );
}
