"use client"

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function CursorFollower() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    // Set initial position off-screen and ensure it's hidden initially
    gsap.set(cursor, {
      x: -100,
      y: -100,
      scale: 0,
      opacity: 0
    });

    let mouseX = 0;
    let mouseY = 0;
    let currentX = -100; // Initialize to match initial GSAP position
    let currentY = -100; // Initialize to match initial GSAP position
    let targetX = 0;
    let targetY = 0;
    let isVisible = false;
    let isMoving = false;
    let movementTimeout: NodeJS.Timeout;

    // Mouse move handler
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Mark as moving and reset timeout
      isMoving = true;
      clearTimeout(movementTimeout);
      
      // Set timeout to detect when cursor stops moving
      movementTimeout = setTimeout(() => {
        isMoving = false;
      }, 200); // 200ms delay for smoother transition to stopped state

      // Show cursor follower if not visible
      if (!isVisible) {
        isVisible = true;
        // Initialize current position to first mouse position for smoother appearance
        currentX = mouseX + 30;
        currentY = mouseY + 30;
        gsap.to(cursor, {
          scale: 1,
          opacity: 1,
          duration: 0.4,
          ease: "back.out(1.2)" // Gentler bounce for smoother feel
        });
      }
    };

    // Mouse enter handler (when mouse enters the viewport)
    const handleMouseEnter = () => {
      if (cursor) {
        gsap.to(cursor, {
          scale: 1,
          opacity: 1,
          duration: 0.3,
          ease: "back.out(1.7)"
        });
      }
    };

    // Mouse leave handler (when mouse leaves the viewport)
    const handleMouseLeave = () => {
      if (cursor) {
        gsap.to(cursor, {
          scale: 0,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in"
        });
        isVisible = false;
      }
    };

    // Ultra smooth cursor following animation with interpolation
    const updateCursorPosition = () => {
      if (cursor && isVisible) {
        // Dynamic spacing based on movement state
        const offsetX = isMoving ? 30 : 50;
        const offsetY = isMoving ? 30 : 50;
        
        // Calculate target position
        targetX = mouseX + offsetX;
        targetY = mouseY + offsetY;
        
        // Smooth interpolation with different speeds for moving vs stopped
        const lerpFactor = isMoving ? 0.15 : 0.08; // Higher = faster following
        currentX += (targetX - currentX) * lerpFactor;
        currentY += (targetY - currentY) * lerpFactor;
        
        // Use GSAP set for immediate, smooth positioning without additional easing
        gsap.set(cursor, {
          x: currentX,
          y: currentY
        });
      }
      requestAnimationFrame(updateCursorPosition);
    };

    // Add event listeners
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Start the animation loop
    updateCursorPosition();

    // Cleanup
    return () => {
      clearTimeout(movementTimeout);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="fixed top-0 left-0 pointer-events-none z-[99999]"
      style={{
        width: '25px',
        height: '25px',
        border: '3px solid #000000', // Thicker black border for better visibility
        borderRadius: '50%',
        transform: 'translate(-12.5px, -12.5px)', // Center the circle on its position
        background: 'transparent', // No fill, only border
        boxShadow: '0 0 0 0px white, 0 0 10px rgba(0,0,0,0.3)', // White outline for contrast
      }}
    />
  );
}
