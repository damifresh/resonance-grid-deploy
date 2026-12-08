import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const PREVIEW = ['c4', 'c4', 'c5', 'c4', 'c4', 'c1', 'c4', 'c4', 'c4'];
const COLORS: Record<string, string> = {
  c1: '#6ec5ff',
  c4: '#ff9fb0',
  c5: '#c9a8ff',
};

export const Splash = () => {
  return (
    <div
      className="flex relative flex-col justify-center items-center min-h-screen gap-5 px-6 text-center"
      style={{
        background:
          'radial-gradient(600px 300px at 10% -10%, rgba(124,92,255,0.25), transparent 60%), linear-gradient(180deg, #0b1020 0%, #070c1c 100%)',
        color: '#e8ecf7',
      }}
    >
      <div className="grid grid-cols-3 gap-2">
        {PREVIEW.map((c, i) => (
          <span
            key={i}
            className="block w-7 h-9 rounded-full"
            style={{ background: COLORS[c] }}
          />
        ))}
      </div>
      <div className="flex flex-col items-center gap-1">
        <h1 className="text-2xl font-bold">Resonance Grid</h1>
        <p className="text-sm" style={{ color: '#97a3c2' }}>
          A daily harmony puzzle. Make every row and column one color.
        </p>
      </div>
      <button
        className="h-11 px-6 rounded-full font-semibold cursor-pointer transition-opacity hover:opacity-90"
        style={{ background: '#7c5cff', color: '#fff' }}
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        Play today&apos;s puzzle
      </button>
      <p className="text-xs" style={{ color: '#97a3c2' }}>
        {context.username ? `Good luck, u/${context.username}!` : 'A fresh board every day.'}
      </p>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
