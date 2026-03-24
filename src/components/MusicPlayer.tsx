import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music } from 'lucide-react';

// Using SoundHelix for dummy AI-generated algorithmic music
const TRACKS = [
  {
    id: 1,
    title: "Neon Dreams",
    artist: "AI Synthbot Alpha",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "from-cyan-400 to-blue-500",
    shadow: "shadow-[0_0_30px_rgba(34,211,238,0.5)]"
  },
  {
    id: 2,
    title: "Cybernetic Pulse",
    artist: "Neural Network Beats",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "from-fuchsia-500 to-pink-500",
    shadow: "shadow-[0_0_30px_rgba(217,70,239,0.5)]"
  },
  {
    id: 3,
    title: "Digital Horizon",
    artist: "Algorithmic Waves",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "from-purple-500 to-indigo-500",
    shadow: "shadow-[0_0_30px_rgba(168,85,247,0.5)]"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Playback failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center w-full">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Album Art / Visualizer Placeholder */}
      <div className={`w-32 h-32 mb-8 rounded-full bg-gradient-to-br ${currentTrack.color} flex items-center justify-center ${currentTrack.shadow} ${isPlaying ? 'animate-[spin_8s_linear_infinite]' : ''} transition-all duration-500`}>
        <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center border-4 border-black/50">
          <Music className={`w-6 h-6 ${isPlaying ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]' : 'text-gray-600'}`} />
        </div>
      </div>

      {/* Track Info */}
      <div className="text-center mb-8 w-full">
        <h3 className="text-2xl font-bold text-white truncate px-2 drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] tracking-wide">
          {currentTrack.title}
        </h3>
        <p className="text-sm text-gray-400 truncate px-2 mt-2 tracking-wider uppercase">
          {currentTrack.artist}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="w-full mb-8">
        <div 
          className="h-2 bg-gray-900 rounded-full cursor-pointer relative overflow-hidden border border-white/5"
          onClick={handleProgressClick}
        >
          <div 
            className={`h-full bg-gradient-to-r ${currentTrack.color} shadow-[0_0_10px_currentColor] transition-all duration-100 ease-linear`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-3 font-mono">
          <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
          <span>{formatTime(audioRef.current?.duration || 0)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-8 mb-8">
        <button 
          onClick={handlePrev}
          className="text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.8)] hover:text-cyan-300 hover:drop-shadow-[0_0_20px_rgba(34,211,238,1)] hover:scale-110 transition-all"
        >
          <SkipBack className="w-8 h-8 fill-cyan-400/20" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="text-fuchsia-400 drop-shadow-[0_0_15px_rgba(217,70,239,0.8)] hover:text-fuchsia-300 hover:drop-shadow-[0_0_25px_rgba(217,70,239,1)] hover:scale-110 transition-all"
        >
          {isPlaying ? <Pause className="w-12 h-12 fill-fuchsia-400/20" /> : <Play className="w-12 h-12 fill-fuchsia-400/20" />}
        </button>
        
        <button 
          onClick={handleNext}
          className="text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.8)] hover:text-cyan-300 hover:drop-shadow-[0_0_20px_rgba(34,211,238,1)] hover:scale-110 transition-all"
        >
          <SkipForward className="w-8 h-8 fill-cyan-400/20" />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-4 w-full px-2 bg-gray-900/50 p-3 rounded-xl border border-white/5">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />
      </div>
    </div>
  );
}
