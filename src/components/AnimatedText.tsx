"use client";

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface AnimatedTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'fade';
  trigger?: boolean;
}

export default function AnimatedText({ 
  children, 
  className = '', 
  delay = 0,
  duration = 0.8,
  direction = 'up',
  trigger = true
}: AnimatedTextProps) {
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!textRef.current) return;

    const element = textRef.current;
    
    // Always set initial hidden state on mount
    let initialState: any = { opacity: 0 };

    switch (direction) {
      case 'up':
        initialState.y = 30;
        break;
      case 'down':
        initialState.y = -30;
        break;
      case 'left':
        initialState.x = 30;
        break;
      case 'right':
        initialState.x = -30;
        break;
      case 'fade':
        // Only opacity animation
        break;
    }

    // Set initial hidden state immediately
    gsap.set(element, initialState);
  }, []); // Run once on mount

  useEffect(() => {
    if (!textRef.current || !trigger) return;

    const element = textRef.current;
    
    // Set final state for animation
    let finalState: any = { opacity: 1 };

    switch (direction) {
      case 'up':
      case 'down':
        finalState.y = 0;
        break;
      case 'left':
      case 'right':
        finalState.x = 0;
        break;
      case 'fade':
        // Only opacity animation
        break;
    }

    // Animate to final state
    gsap.to(element, {
      ...finalState,
      duration,
      delay,
      ease: "power3.out"
    });

  }, [delay, duration, direction, trigger]);

  return (
    <div ref={textRef} className={className}>
      {children}
    </div>
  );
}
