import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Module1Props } from '@/pages/Module1Props';
import { Module2State } from '@/pages/Module2State';
import { Module3Effects } from '@/pages/Module3Effects';
import { Module4Performance } from '@/pages/Module4Performance';
import { Module5Context } from '@/pages/Module5Context';
import { Module6CustomHooks } from '@/pages/Module6CustomHooks';
import { ModulePlaceholder } from '@/pages/ModulePlaceholder';
import { NotFound } from '@/pages/NotFound';

/**
 * The route table.
 *
 * CONCEPT: <AppShell /> is a *layout route* — it has no path of its own, and
 * every route nested inside it renders into its <Outlet />. That is what keeps
 * the sidebar and top bar mounted across navigation instead of tearing them
 * down and rebuilding them on every click.
 *
 * Route order matters: React Router picks the most specific match, so
 * /module/jsx-props wins over /module/:slug even though both could match.
 *
 * To promote a module from placeholder to real:
 *   1. flip its `status` to 'ready' in src/config/modules.ts
 *   2. add one <Route> here, above the :slug catch-all
 */
function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        {/* `replace` swaps the history entry instead of pushing a new one, so
            the back button does not bounce the user between / and the module. */}
        <Route path="/" element={<Navigate to="/module/jsx-props" replace />} />

        <Route path="/module/jsx-props" element={<Module1Props />} />
        <Route path="/module/state" element={<Module2State />} />
        <Route path="/module/effects" element={<Module3Effects />} />
        <Route path="/module/performance" element={<Module4Performance />} />
        <Route path="/module/context" element={<Module5Context />} />
        <Route path="/module/custom-hooks" element={<Module6CustomHooks />} />

        {/* Any other slug in MODULES that has no route yet. */}
        <Route path="/module/:slug" element={<ModulePlaceholder />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
