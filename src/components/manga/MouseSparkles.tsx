'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  speedX: number;
  speedY: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
}

const PASTEL_COLORS = ['#FF7E90', '#48CFAD', '#FFCE54', '#4FC1E9', '#AC92EC'];

export default function MouseSparkles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Check reduced motion preference or touch devices
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if ('ontouchstart' in window && window.innerWidth < 768) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles: Particle[] = [];
    let mouseX = -100;
    let mouseY = -100;
    let lastTime = 0;

    const drawStar = (cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number, rot: number) => {
      let rotStep = (Math.PI / 2) * 3;
      const step = Math.PI / spikes;
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        let x = cx + Math.cos(rotStep + rot) * outerRadius;
        let y = cy + Math.sin(rotStep + rot) * outerRadius;
        ctx.lineTo(x, y);
        rotStep += step;

        x = cx + Math.cos(rotStep + rot) * innerRadius;
        y = cy + Math.sin(rotStep + rot) * innerRadius;
        ctx.lineTo(x, y);
        rotStep += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.fill();
    };

    const addParticles = (x: number, y: number) => {
      const count = 2;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 12,
          size: Math.random() * 4 + 3,
          color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
          speedX: (Math.random() - 0.5) * 1.5,
          speedY: Math.random() * 1.2 + 0.6,
          opacity: 0.9,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.1,
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const now = performance.now();
      if (now - lastTime > 35) {
        addParticles(mouseX, mouseY);
        lastTime = now;
      }
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.opacity -= 0.022;
        p.size *= 0.97;
        p.rotation += p.rotationSpeed;

        if (p.opacity <= 0 || p.size <= 0.5) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;
        drawStar(p.x, p.y, 4, p.size, p.size * 0.45, p.rotation);
        ctx.restore();
      }

      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    />
  );
}
