import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

/**
 * NotFound — the 404 page.
 *
 * LEARN: this uses <Link>, not <a href>. An anchor triggers a full page load:
 * the browser throws away the React app and rebuilds it from scratch, losing
 * all state. <Link> updates the URL and lets the router swap the matched
 * component in place. Use <a> only for links leaving the app.
 */
export function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <Compass className="h-10 w-10 text-muted" aria-hidden="true" />
      <h2 className="mt-4 text-lg font-semibold text-text">No module here</h2>
      <p className="mt-1 max-w-sm text-sm text-muted">
        That URL does not match a module in the curriculum.
      </p>
      <Link
        to="/module/jsx-props"
        className="mt-5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Start at Module 1
      </Link>
    </div>
  );
}
