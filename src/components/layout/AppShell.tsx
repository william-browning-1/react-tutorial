import { useEffect, useState } from 'react';
import { Outlet, useMatch } from 'react-router-dom';
import { X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { getModule } from '@/config/modules';
import { cn } from '@/utils/cn';

/**
 * AppShell — the persistent frame every module page renders inside.
 *
 * CONCEPT: this is a react-router *layout route*. It renders <Outlet />, and
 * whichever child route matched the URL appears there. The sidebar and top bar
 * are mounted once and survive navigation, so switching modules does not
 * rebuild them — or lose the scroll position of the sidebar.
 */
export function AppShell() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // LEARN: useMatch tests the URL against a pattern and returns the params, or
  // null. useParams() would not work here — this component sits *above* the
  // route that declares :slug, so it cannot see that param.
  const match = useMatch('/module/:slug');
  const activeModule = getModule(match?.params.slug);

  // Close the drawer whenever the route changes, so tapping a module on mobile
  // does not leave the menu covering the page you just navigated to.
  useEffect(() => {
    setIsDrawerOpen(false);
  }, [match?.params.slug]);

  useEffect(() => {
    if (!isDrawerOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    // LEARN: this returned function is the effect's *cleanup*. React runs it
    // before the next effect and again on unmount. Without it every open would
    // add another listener and none would ever be removed — the classic React
    // memory leak. Module 3 makes this visible.
    return () => window.removeEventListener('keydown', onKeyDown);

    // EXERCISE: comment out the return line above, then open and close the
    // drawer ten times with the console open. Add a console.log inside
    // onKeyDown first — you will see it fire ten times per keypress.
  }, [isDrawerOpen]);

  return (
    <div className="min-h-screen bg-bg">
      {/* Desktop sidebar: always present from md up. */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-surface md:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer. Rendered only while open, so its DOM does not sit
          around collecting focus when it is invisible. */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-border bg-surface shadow-xl">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              aria-label="Close module menu"
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-accent"
            >
              <X className="h-4 w-4" />
            </button>
            <Sidebar onNavigate={() => setIsDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className={cn('md:pl-64')}>
        <TopBar
          moduleNumber={activeModule?.order ?? null}
          title={activeModule?.title ?? 'React Learning Sandbox'}
          onMenuClick={() => setIsDrawerOpen(true)}
        />
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
