import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import i18n from './utils/i18n';
import { parseRailMindLink } from './utils/railmindLink';
import './styles/globals.css';

// A RailMind link may ask for a language. Apply it before the first render:
// components subscribe to language changes only after they mount, so a change
// made from an effect on first load would leave <html dir> behind.
const linkedLanguage = parseRailMindLink(window.location.search).lang;
if (linkedLanguage) void i18n.changeLanguage(linkedLanguage);

const root = document.getElementById('root');
if (!root) {
  throw new Error('Root container #root not found');
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Register the service worker in production only. In dev, Vite already owns
// the module graph and a stale worker would break HMR.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((err) => {
      console.warn('[sw] registration failed', err);
    });
  });
}
