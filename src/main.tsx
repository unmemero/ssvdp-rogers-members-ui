import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { BrowserRouter } from 'react-router-dom';
import '@mantine/core/styles.css';
import './styles/global.css';
import './i18n';
import { MockAuthProvider } from './context/MockAuthContext';
import { theme } from './theme';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme} deduplicateInlineStyles>
      <BrowserRouter>
        <MockAuthProvider>
          <App />
        </MockAuthProvider>
      </BrowserRouter>
    </MantineProvider>
  </StrictMode>,
);
