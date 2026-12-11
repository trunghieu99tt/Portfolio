'use client';
import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { startStage } from './engine';

export function ParticleStage({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    const intro = stage.closest('[data-stage]')?.querySelectorAll('[data-hero-enter]');
    const motion = gsap.matchMedia();
    motion.add({ all: 'all', animate: '(prefers-reduced-motion: no-preference)' }, ({ conditions }) => {
      const animate = Boolean(conditions?.animate);
      if (animate && intro?.length) {
        gsap.from(intro, { y: 14, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' });
      }
      const words = stage.closest('[data-stage]')?.querySelectorAll('[data-word]');
      if (animate && words?.length) {
        gsap.from(words, { yPercent: 115, rotate: 4, duration: 1, stagger: 0.09, ease: 'expo.out', clearProps: 'transform' });
      }
      return startStage(stage, animate);
    });
    return () => motion.revert();
  }, []);
  return <div ref={ref} className={className} aria-hidden="true" />;
}
