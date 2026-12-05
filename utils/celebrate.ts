import confetti from 'canvas-confetti';

const COLORS = ['#f5d67b', '#e8c77a', '#c4b5fd', '#f0abfc', '#ffffff'];

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function burstAtElement(el: HTMLElement | null): void {
  if (prefersReducedMotion()) return;

  let origin = { x: 0.5, y: 0.5 };
  if (el && window.innerWidth > 0 && window.innerHeight > 0) {
    const rect = el.getBoundingClientRect();
    origin = {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    };
  }

  confetti({
    particleCount: 60,
    spread: 70,
    startVelocity: 25,
    scalar: 0.8,
    ticks: 120,
    shapes: ['star', 'circle'],
    colors: COLORS,
    origin,
    disableForReducedMotion: true,
  });
}

export function burstCenter(): void {
  if (prefersReducedMotion()) return;

  confetti({
    particleCount: 120,
    spread: 95,
    startVelocity: 32,
    scalar: 0.9,
    ticks: 150,
    shapes: ['star', 'circle'],
    colors: COLORS,
    origin: { x: 0.5, y: 0.5 },
    disableForReducedMotion: true,
  });
}
