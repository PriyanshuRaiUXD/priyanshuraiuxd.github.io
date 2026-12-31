import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/hanken-grotesk';
import { App } from './App';

try { if (localStorage.getItem('pr.motion') === 'off') document.documentElement.dataset.motion = 'off'; } catch { /* private window */ }
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
