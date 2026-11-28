import { useEffect, useRef } from "react";

const ECTO = "#7cffb2";
const CANDLE = "#ffb347";
const MAX_DPR = 2;
const REPEL_RADIUS = 140;

type Orb = {
  baseX: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  frequency: number;
  phase: number;
  alpha: number;
  offsetX: number;
  offsetY: number;
  sprite: HTMLCanvasElement;
};

function makeSprite(color: string): HTMLCanvasElement {
  const size = 96;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const paint = sprite.getContext("2d");
  if (!paint) return sprite;
  const center = size / 2;
  const gradient = paint.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, `${color}cc`);
  gradient.addColorStop(0.3, `${color}55`);
  gradient.addColorStop(0.65, `${color}1a`);
  gradient.addColorStop(1, `${color}00`);
  paint.fillStyle = gradient;
  paint.fillRect(0, 0, size, size);
  return sprite;
}

function spawnOrb(width: number, height: number, sprites: HTMLCanvasElement[], initial: boolean): Orb {
  return {
    baseX: Math.random() * width,
    y: initial ? Math.random() * height : height + 32 + Math.random() * 80,
    radius: 1.6 + Math.random() * 3.4,
    speed: 0.1 + Math.random() * 0.25,
    drift: 10 + Math.random() * 28,
    frequency: 0.00018 + Math.random() * 0.00045,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.16 + Math.random() * 0.34,
    offsetX: 0,
    offsetY: 0,
    sprite: sprites[Math.random() < 0.58 ? 0 : 1],
  };
}

function createOrbs(width: number, height: number, sprites: HTMLCanvasElement[]): Orb[] {
  const count = Math.max(30, Math.min(45, Math.round((width * height) / 36_000)));
  return Array.from({ length: count }, () => spawnOrb(width, height, sprites, true));
}

export function SpiritCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const paint = canvas.getContext("2d");
    if (!paint) return;

    const sprites = [makeSprite(ECTO), makeSprite(CANDLE)];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = { x: 0, y: 0, active: false };
    let width = 0;
    let height = 0;
    let orbs: Orb[] = [];
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      const previousWidth = width || window.innerWidth;
      const previousHeight = height || window.innerHeight;
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      paint.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!orbs.length) {
        orbs = createOrbs(width, height, sprites);
        return;
      }
      const scaleX = width / previousWidth;
      const scaleY = height / previousHeight;
      for (const orb of orbs) {
        orb.baseX *= scaleX;
        orb.y *= scaleY;
      }
    };

    const draw = (now: number, delta: number) => {
      paint.clearRect(0, 0, width, height);
      paint.globalCompositeOperation = "lighter";
      for (const orb of orbs) {
        orb.y -= orb.speed * delta;
        if (orb.y < -48) {
          const fresh = spawnOrb(width, height, sprites, false);
          orb.baseX = fresh.baseX;
          orb.y = fresh.y;
          orb.radius = fresh.radius;
          orb.speed = fresh.speed;
          orb.drift = fresh.drift;
          orb.frequency = fresh.frequency;
          orb.phase = fresh.phase;
          orb.alpha = fresh.alpha;
          orb.offsetX = 0;
          orb.offsetY = 0;
          orb.sprite = fresh.sprite;
        }

        const x = orb.baseX + Math.sin(now * orb.frequency + orb.phase) * orb.drift + orb.offsetX;
        const y = orb.y + orb.offsetY;

        if (mouse.active) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const distanceSq = dx * dx + dy * dy;
          if (distanceSq > 0.01 && distanceSq < REPEL_RADIUS * REPEL_RADIUS) {
            const distance = Math.sqrt(distanceSq);
            const force = (1 - distance / REPEL_RADIUS) * 0.7 * delta;
            orb.offsetX += (dx / distance) * force;
            orb.offsetY += (dy / distance) * force;
          }
        }

        orb.offsetX *= 0.94;
        orb.offsetY *= 0.94;

        const size = orb.radius * 6;
        paint.globalAlpha = orb.alpha;
        paint.drawImage(orb.sprite, x - size / 2, y - size / 2, size, size);
      }
      paint.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const delta = Math.min(48, now - last) / 16.667;
      last = now;
      draw(now, delta);
      frame = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (frame || motion.matches || document.hidden) return;
      last = performance.now();
      frame = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      if (!frame) return;
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const onMotionChange = () => {
      if (motion.matches) {
        stop();
        draw(performance.now(), 0);
      } else {
        start();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.active = true;
    };

    const onPointerLeave = () => {
      mouse.active = false;
    };

    resize();
    draw(performance.now(), 0);
    start();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotionChange);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
