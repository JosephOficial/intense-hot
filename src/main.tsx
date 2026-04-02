import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './styles/msn-emoticons.css';

// Cache busting - clear localStorage on version change
const APP_VERSION = '1.0.2';
const STORED_VERSION = localStorage.getItem('app_version');

if (STORED_VERSION !== APP_VERSION) {
  // Preserve certain keys during version upgrade
  const preserveKeys = ['theme', 'user_preferences'];
  const preserved: Record<string, string | null> = {};
  
  preserveKeys.forEach(key => {
    preserved[key] = localStorage.getItem(key);
  });
  
  localStorage.clear();
  localStorage.setItem('app_version', APP_VERSION);
  
  // Restore preserved keys
  Object.entries(preserved).forEach(([key, value]) => {
    if (value) localStorage.setItem(key, value);
  });
}

// Performance: Preconnect to critical origins
const preconnectLinks = [
  'https://zghvcuigadcamheqnaxg.supabase.co'
];

preconnectLinks.forEach(href => {
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = href;
  document.head.appendChild(link);
});

// Use concurrent rendering for better performance
const root = createRoot(document.getElementById("root")!);

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
