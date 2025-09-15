"use client";

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface ThinLineAnimationProps {
  trigger: boolean;
  onComplete?: () => void;
}

export default function ThinLineAnimation({ trigger, onComplete }: ThinLineAnimationProps) {
  const lineRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!trigger || !lineRef.current || hasAnimatedRef.current) return;

    hasAnimatedRef.current = true;
    const line = lineRef.current;

    // Set initial state - line hidden off-screen to the left
    gsap.set(line, {
      scaleX: 0,
      transformOrigin: "left center",
      opacity: 1
    });

    // Create the animation timeline for curtain-like flow
    const tl = gsap.timeline({
      onComplete: () => {
        onComplete?.();
      }
    });

    tl
      // Phase 1: Line appears from left with curtain-like flow
      .to(line, {
        scaleX: 1,
        duration: 1.2,
        ease: "power3.out"
      })
      // Phase 2: Brief pause to let it settle
      .to(line, {
        scaleX: 1,
        duration: 0.3,
        ease: "none"
      })
      // Phase 3: Line wraps away like curtain - change origin to right and scale down
      .set(line, {
        transformOrigin: "right center"
      })
      .to(line, {
        scaleX: 0,
        duration: 0.8,
        ease: "power3.in"
      });

  }, [trigger, onComplete]);

  return (
    <div className="fixed inset-0 z-[9998] pointer-events-none flex items-center justify-center">
      <div
        ref={lineRef}
        className="w-full h-[0.5px] bg-black"
        style={{
          transform: 'scaleX(0)',
          transformOrigin: 'left center',
          opacity: trigger ? 1 : 0
        }}
      />
    </div>
  );
}
