import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './App.css'; // ← Sab styling App.css mein hai

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);