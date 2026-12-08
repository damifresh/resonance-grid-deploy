import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App.tsx';

const root = document.getElementById('root')!;
root.innerHTML = '';
const el = document.createElement('div');
el.className = 'app-shell';
document.body.appendChild(el);
ReactDOM.createRoot(el).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);