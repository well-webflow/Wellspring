import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { HashRouter } from './lib/hashHistory';
import { ErrorBoundary } from './components/ErrorBoundary';

// Production CSS is built by the Tailwind CLI (build-css.js) so it ships with a source map;
// Vite can only produce CSS source maps in dev.
if (import.meta.env.DEV) import('./index.css');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <App />
      </HashRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
