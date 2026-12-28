import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './wolf-grey.css';
import WolfGreyApp from './WolfGreyApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WolfGreyApp />
  </StrictMode>,
);
