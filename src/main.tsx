import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/noto-serif-sc/400.css';
import '@fontsource/noto-serif-sc/600.css';
import '@fontsource/noto-serif-sc/700.css';
import './styles/theme.css';
import App from './App.tsx';
import './styles/refinements.css';

if (import.meta.env.MODE === 'desktop') {
  // Start independently of React strict-mode mounts, including during development.
  import('./desktop/intro').then(({ start }) => start()).catch(() => {
    document.documentElement.removeAttribute('data-opening');
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.MODE !== 'desktop') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
