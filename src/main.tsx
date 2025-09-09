import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import "./index.css";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className='max-w-[1300px] mx-auto py-16 px-4 '>
      <App />
    </main>
  </StrictMode>,
)
