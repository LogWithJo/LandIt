import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProviders } from '../providers';
import '@/index.css';
import '@/shared/config/i18n';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>,
);
