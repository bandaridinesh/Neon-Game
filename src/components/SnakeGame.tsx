import React, { useEffect, useRef, useState } from 'react';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

const GRID_SIZE = 20;
const TILE_SIZE = 20; // 400x400 canvas
const CANVAS_SIZE = GRID_SIZE * TILE_SIZE;

type Point = { x: number; y: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string };

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Game state refs (to avoid dependency issues in rAF)
  const snakeRef = useRef<Point[]>([{ x: 10, y: 10 }]);
  const dirRef = useRef<Point>({ x: 0, y: -1 });
  const nextDirRef = useRef<Point>({ x: 0, y: -1 });
  const foodRef = useRef<Point>({ x: 5, y: 5 });
  const particlesRef = useRef<Particle[]>([]);
  const screenShakeRef = useRef<number>(0);
  const lastMoveTimeRef = useRef<number>(0);
  const gameOverRef = useRef(false);
  const pausedRef = useRef(false);

  const MOVE_INTERVAL = 80; // ms

  const spawnFood = (snake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!snake.some(s => s.x === newFood.x && s.y === newFood.y)) break;
    }
    foodRef.current = newFood;
  };

  const spawnParticles = (x: number, y: number, color: string) => {
    for (let i = 0; i < 15; i++) {
      particlesRef.current.push({
        x: x * TILE_SIZE + TILE_SIZE / 2,
        y: y * TILE_SIZE + TILE_SIZE / 2,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color
      });
    }
  };

  const resetGame = () => {
    snakeRef.current = [{ x: 10, y: 10 }];
    dirRef.current = { x: 0, y: -1 };
    nextDirRef.current = { x: 0, y: -1 };
    spawnFood(snakeRef.current);
    particlesRef.current = [];
    screenShakeRef.current = 0;
    setScore(0);
    onScoreChange(0);
    setGameOver(false);
    gameOverRef.current = false;
    setIsPaused(false);
    pausedRef.current = false;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        setIsPaused(p => {
          pausedRef.current = !p;
          return !p;
        });
        return;
      }

      if (gameOverRef.current && e.key === 'Enter') {
        resetGame();
        return;
      }

      const { x, y } = dirRef.current;
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': if (y === 0) nextDirRef.current = { x: 0, y: -1 }; break;
        case 'ArrowDown': case 's': case 'S': if (y === 0) nextDirRef.current = { x: 0, y: 1 }; break;
        case 'ArrowLeft': case 'a': case 'A': if (x === 0) nextDirRef.current = { x: -1, y: 0 }; break;
        case 'ArrowRight': case 'd': case 'D': if (x === 0) nextDirRef.current = { x: 1, y: 0 }; break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const loop = (time: number) => {
      animationFrameId = requestAnimationFrame(loop);

      if (pausedRef.current) return;

      // Logic update
      if (!gameOverRef.current && time - lastMoveTimeRef.current > MOVE_INTERVAL) {
        lastMoveTimeRef.current = time;
        dirRef.current = nextDirRef.current;
        
        const head = snakeRef.current[0];
        const newHead = { x: head.x + dirRef.current.x, y: head.y + dirRef.current.y };

        // Collision
        if (
          newHead.x < 0 || newHead.x >= GRID_SIZE ||
          newHead.y < 0 || newHead.y >= GRID_SIZE ||
          snakeRef.current.some(s => s.x === newHead.x && s.y === newHead.y)
        ) {
          gameOverRef.current = true;
          setGameOver(true);
          screenShakeRef.current = 20; // Big shake on death
          spawnParticles(head.x, head.y, '#f0f');
        } else {
          snakeRef.current.unshift(newHead);
          if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
            // Eat food
            setScore(s => {
              const ns = s + 10;
              onScoreChange(ns);
              return ns;
            });
            screenShakeRef.current = 5; // Small shake on eat
            spawnParticles(foodRef.current.x, foodRef.current.y, '#0ff');
            spawnFood(snakeRef.current);
          } else {
            snakeRef.current.pop();
          }
        }
      }

      // Update particles
      particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
      });
      particlesRef.current = particlesRef.current.filter(p => p.life > 0);

      // Update screen shake
      if (screenShakeRef.current > 0) {
        screenShakeRef.current *= 0.9;
        if (screenShakeRef.current < 0.5) screenShakeRef.current = 0;
      }

      // Render
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      ctx.save();
      if (screenShakeRef.current > 0) {
        const dx = (Math.random() - 0.5) * screenShakeRef.current;
        const dy = (Math.random() - 0.5) * screenShakeRef.current;
        ctx.translate(dx, dy);
      }

      // Draw grid lines
      ctx.strokeStyle = '#0ff2';
      ctx.lineWidth = 1;
      for (let i = 0; i <= CANVAS_SIZE; i += TILE_SIZE) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, CANVAS_SIZE); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(CANVAS_SIZE, i); ctx.stroke();
      }

      // Draw Food
      ctx.fillStyle = '#f0f';
      ctx.shadowColor = '#f0f';
      ctx.shadowBlur = 15;
      ctx.fillRect(foodRef.current.x * TILE_SIZE + 2, foodRef.current.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      // Draw Snake
      snakeRef.current.forEach((segment, i) => {
        ctx.fillStyle = i === 0 ? '#fff' : '#0ff';
        ctx.shadowColor = '#0ff';
        ctx.shadowBlur = i === 0 ? 20 : 10;
        ctx.fillRect(segment.x * TILE_SIZE + 1, segment.y * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      });

      // Draw Particles
      particlesRef.current.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
      });

      ctx.restore();
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [onScoreChange]);

  return (
    <div className="relative flex flex-col items-center w-full max-w-[400px] aspect-square">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="w-full h-full object-contain bg-black"
      />

      {gameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
          <h2 className="text-5xl font-bold text-[#f0f] glitch-text mb-4" data-text="FATAL_ERROR">
            FATAL_ERROR
          </h2>
          <p className="text-[#0ff] mb-8 text-2xl">YIELD: {score}</p>
          <button
            onClick={resetGame}
            className="px-6 py-2 bg-black border-2 border-[#0ff] text-[#0ff] hover:bg-[#0ff] hover:text-black transition-colors uppercase tracking-widest text-xl shadow-[4px_4px_0px_#f0f]"
          >
            REBOOT_SYS
          </button>
        </div>
      )}

      {isPaused && !gameOver && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20">
          <h2 className="text-4xl font-bold text-[#0ff] glitch-text animate-pulse" data-text="SYS.PAUSED">
            SYS.PAUSED
          </h2>
        </div>
      )}

      <div className="absolute -bottom-10 text-sm text-[#f0f] flex gap-6 uppercase tracking-widest">
        <span><kbd className="text-[#0ff] border border-[#0ff] px-1">WASD</kbd> INPUT</span>
        <span><kbd className="text-[#0ff] border border-[#0ff] px-1">SPC</kbd> HALT</span>
      </div>
    </div>
  );
}
