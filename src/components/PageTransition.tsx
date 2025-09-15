"use client";

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface PageTransitionProps {
  isActive: boolean;
  onComplete?: () => void;
}

export default function PageTransition({ isActive, onComplete }: PageTransitionProps) {
  const rectangleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive || !rectangleRef.current) return;

    const rectangle = rectangleRef.current;

    // Set initial state - rectangle positioned below viewport
    gsap.set(rectangle, {
      y: '100vh',
      scaleY: 1,
      opacity: 1,
      transformOrigin: "bottom center"
    });

    // Create the animation timeline
    const tl = gsap.timeline();

    tl
      // Phase 1: Rise from bottom to 60% (covers bottom half only)
      .to(rectangle, {
        y: '40vh', // Stops at 60% coverage
        duration: 0.6,
        ease: "power3.out"
      })
      // Brief pause at 60%
      .to(rectangle, {
        y: '40vh',
        duration: 0.2,
        ease: "none"
      })
      // Phase 2: Complete rise to cover entire screen
      .to(rectangle, {
        y: '0vh', // Covers 100% of screen
        duration: 0.4,
        ease: "power3.in"
      })
      // Small pause at full coverage for smooth transition
      .to(rectangle, {
        y: '0vh',
        duration: 0.2,
        ease: "none"
      })
      // Phase 3: Start curtain opening - smooth gradual reveal
      .to(rectangle, {
        y: '-20vh', // Gradual reveal from bottom (less aggressive)
        duration: 0.7,
        ease: "power2.out"
      })
      // Phase 4: Continue smooth curtain wrapping
      .to(rectangle, {
        y: '-60vh', // Continue upward motion
        duration: 0.8,
        ease: "power2.inOut"
      })
      // Phase 5: Final natural curtain close with scale effect
      .to(rectangle, {
        y: '-100vh',
        scaleY: 0.3, // Scale down for natural curtain wrap effect
        duration: 0.6,
        ease: "power3.in",
        transformOrigin: "top center"
      })
      // Phase 6: Final fade out for smooth completion
      .to(rectangle, {
        opacity: 0,
        duration: 0.3,
        ease: "power2.out"
      })
      // Navigate only after the entire animation completes
      .call(() => {
        onComplete?.();
      });

  }, [isActive, onComplete]);

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 z-[999999] pointer-events-none">
      <div
        ref={rectangleRef}
        className="absolute inset-x-0 top-0 h-screen w-full bg-black"
        style={{
          transform: 'translateY(100vh)'
        }}
      />
    </div>
  );
}
