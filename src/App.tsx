import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-[#050505] text-[#0ff] flex flex-col items-center justify-center p-4 font-['VT323'] overflow-hidden relative">
      <div className="noise-overlay" />
      <div className="scanlines" />

      {/* Header */}
      <header className="mb-6 text-center z-10 screen-tear">
        <h1 className="text-5xl md:text-7xl font-bold tracking-widest text-white glitch-text uppercase" data-text="SYS.PROTOCOL_SNAKE">
          SYS.PROTOCOL_SNAKE
        </h1>
        <div className="mt-4 inline-block px-8 py-2 border-2 border-[#f0f] bg-black shadow-[4px_4px_0px_#0ff]">
          <p className="text-[#0ff] tracking-widest uppercase text-3xl flex items-center gap-4">
            DATA_YIELD: <span className="text-[#f0f]">{score.toString().padStart(4, '0')}</span>
          </p>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start max-w-6xl w-full justify-center z-10">
        {/* Game Container */}
        <div className="relative p-1 border-4 border-[#0ff] bg-black shadow-[8px_8px_0px_#f0f] screen-tear">
          <SnakeGame onScoreChange={setScore} />
        </div>

        {/* Music Player Container */}
        <div className="w-full lg:w-80 p-6 border-4 border-[#f0f] bg-black shadow-[8px_8px_0px_#0ff]">
          <MusicPlayer />
        </div>
      </div>
    </div>
  );
}
