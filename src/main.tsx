import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeProvider';
import './index.css';
import App from './App';

/**
 * The entry point. Read the nesting below as an onion — each layer wraps
 * everything inside it:
 *
 *   StrictMode    development-only checks
 *   BrowserRouter makes URL data available to every route hook
 *   ThemeProvider makes theme available to every useTheme() call
 *   App           the routes themselves
 *
 * Order matters. ThemeProvider sits inside BrowserRouter so it *could* read
 * the URL if it ever needed to; a provider can only use context from above it.
 *
 * LEARN: StrictMode deliberately double-invokes your components and effects in
 * development. That is not a bug — it is React surfacing effects that are not
 * safe to run twice, i.e. the ones missing a cleanup function. It does nothing
 * in production builds. Module 3 leans on this hard.
 */

// The `!` tells TypeScript "this is definitely not null". Safe here because
// index.html always contains <div id="root">.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
