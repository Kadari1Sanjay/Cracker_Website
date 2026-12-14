import React, { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
}

export const FireworksCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let particles: Particle[] = [];
    const colors = ['#F59E0B', '#FBBF24', '#EA580C', '#EC4899', '#38BDF8', '#10B981', '#FFFDF7'];

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const spawnFirework = (targetX?: number, targetY?: number) => {
      const x = targetX ?? Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
      const y = targetY ?? Math.random() * (canvas.height * 0.45) + 60;
      const count = 35 + Math.floor(Math.random() * 25);
      const chosenColor = colors[Math.floor(Math.random() * colors.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = 1.5 + Math.random() * 3.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: Math.random() > 0.4 ? chosenColor : '#FBBF24',
          size: 1.2 + Math.random() * 2,
          decay: 0.012 + Math.random() * 0.015,
        });
      }
    };

    let lastSpawn = 0;
    const loop = (timestamp: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (timestamp - lastSpawn > 2200 && particles.length < 150) {
        spawnFirework();
        lastSpawn = timestamp;
      }

      particles = particles.filter((p) => p.alpha > 0);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04; // gentle gravity
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled]);

  return (
    <>
      {enabled && (
        <canvas
          ref={canvasRef}
          className="fixed inset-0 pointer-events-none z-0 opacity-40"
        />
      )}
      {/* Subtle toggle badge */}
      <button
        onClick={() => setEnabled((prev) => !prev)}
        title={enabled ? 'Pause ambient fireworks' : 'Enable ambient fireworks'}
        className="fixed bottom-4 left-4 z-40 bg-[#1C1829]/80 hover:bg-[#27223B] backdrop-blur-md border border-[#F59E0B]/30 text-[#D8C3AD] text-xs px-2.5 py-1.5 rounded-full flex items-center gap-1.5 transition-all shadow-lg"
      >
        <span className={`w-2 h-2 rounded-full ${enabled ? 'bg-emerald-400 animate-ping' : 'bg-gray-500'}`} />
        <span>{enabled ? '✨ Sparks: On' : '✨ Sparks: Off'}</span>
      </button>
    </>
  );
};
