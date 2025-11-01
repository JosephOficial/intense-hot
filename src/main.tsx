import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Cache busting - clear localStorage on version change
const APP_VERSION = '1.0.1';
const STORED_VERSION = localStorage.getItem('app_version');

if (STORED_VERSION !== APP_VERSION) {
  localStorage.clear();
  localStorage.setItem('app_version', APP_VERSION);
  window.location.reload();
}

createRoot(document.getElementById("root")!).render(<App />);
