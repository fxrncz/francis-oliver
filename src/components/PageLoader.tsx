"use client"

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { localGotham } from "@/app/fonts";

interface PageLoaderProps {
  onComplete: () => void;
}

export default function PageLoader({ onComplete }: PageLoaderProps) {
  const leftRectRef = useRef<HTMLDivElement>(null);
  const rightRectRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const centerLineRef = useRef<HTMLDivElement>(null);
  const horizontalLineRef = useRef<HTMLDivElement>(null);
  const horizontalLineLeftRef = useRef<HTMLDivElement>(null);
  const horizontalLineRightRef = useRef<HTMLDivElement>(null);
  const circleDotsRef = useRef<HTMLDivElement>(null);
  const francisTextRef = useRef<HTMLDivElement>(null);
  const oliverTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Ensure we're on the client side
    if (typeof window === 'undefined') return;
    const tl = gsap.timeline({
      onComplete: () => {
        // Call onComplete after animation finishes
        setTimeout(onComplete, 100);
      }
    });

    // Set initial positions - rectangles start off-screen
    gsap.set(leftRectRef.current, { x: "-100%" });
    gsap.set(rightRectRef.current, { x: "100%" });
    // Set initial state for center line - hidden and full height
    gsap.set(centerLineRef.current, { 
      opacity: 0, 
      scaleY: 1,
      transformOrigin: "center center"
    });
    // Set initial state for main horizontal line - hidden and zero width
    gsap.set(horizontalLineRef.current, { 
      opacity: 0, 
      scaleX: 0,
      transformOrigin: "left center"
    });
    // Set initial state for split line parts - hidden initially with scale
    gsap.set([horizontalLineLeftRef.current, horizontalLineRightRef.current], { 
      opacity: 0,
      scaleX: 0
    });
    gsap.set(horizontalLineLeftRef.current, { 
      transformOrigin: "right center" // Scale from the gap
    });
    gsap.set(horizontalLineRightRef.current, { 
      transformOrigin: "left center" // Scale from the gap
    });
    // Set initial state for circle dots - hidden
    gsap.set(circleDotsRef.current, { 
      opacity: 0
    });
    // Set initial state for FRANCIS letters - curtain effect from top
    const francisLetters = francisTextRef.current?.children;
    if (francisLetters) {
      gsap.set(francisLetters, {
        opacity: 0, // Hidden initially
        y: -80, // Slight offset for curtain effect
        scale: 1,
        rotation: 0
      });
    }
    
    // Set initial state for OLIVER letters - curtain effect from bottom
    const oliverLetters = oliverTextRef.current?.children;
    if (oliverLetters) {
      gsap.set(oliverLetters, {
        opacity: 0, // Hidden initially
        y: 80, // Slight offset for curtain effect
        scale: 1,
        rotation: 0
      });
    }

    // Animation timeline
    tl
      // Slide rectangles in from both sides to meet in center (0.8s duration)
      .to(leftRectRef.current, {
        x: "0%", // Left rectangle moves to its normal position
        duration: 0.8,
        ease: "power2.inOut"
      })
      .to(rightRectRef.current, {
        x: "0%", // Right rectangle moves to its normal position
        duration: 0.8,
        ease: "power2.inOut"
      }, "-=0.8") // Start at the same time as left rectangle
      // Remove borders and glowing effects from both rectangles when they meet
      .to([leftRectRef.current, rightRectRef.current], {
        borderWidth: 0,
        boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)", // Remove all glow/shadow effects
        duration: 0.2,
        ease: "power2.out"
      }, "-=0.2")
      // Show center line when rectangles meet
      .to(centerLineRef.current, {
        opacity: 1,
        duration: 0.2,
        ease: "power2.out"
      }, "-=0.1") // Appear slightly before rectangles finish sliding
      // Brief pause when rectangles meet (0.2s)
      .to({}, { duration: 0.2 })
      // Animate center line disappearing slower - shrink from top and bottom
      .to(centerLineRef.current, {
        scaleY: 0,
        opacity: 0,
        duration: 0.8, // Slower disappearance
        ease: "power2.inOut"
      })
      // Show complete horizontal line expanding from left to right
      .to(horizontalLineRef.current, {
        opacity: 1,
        scaleX: 1,
        duration: 0.6,
        ease: "power2.out"
      }, "-=0.4") // Start before center line finishes disappearing
      // Brief pause to show complete line
      .to({}, { duration: 0.3 })
      // SMOOTH RIPPING EFFECT: Gradually transform complete line into split parts
      .to(horizontalLineRef.current, {
        scaleX: 0.85, // Shrink slightly from both ends
        duration: 0.3,
        ease: "power2.inOut"
      })
      .to(horizontalLineRef.current, {
        opacity: 0,
        scaleX: 0.7, // Continue shrinking as it fades
        duration: 0.2,
        ease: "power2.out"
      })
      // Show split parts with smooth scaling animation
      .to([horizontalLineLeftRef.current, horizontalLineRightRef.current], {
        opacity: 1,
        scaleX: 1,
        duration: 0.3,
        ease: "power2.out"
      }, "-=0.1")
      // Brief pause after ripping
      .to({}, { duration: 0.2 })
      // Show circle dots and animate them from right to left
      .to(circleDotsRef.current, {
        opacity: 1,
        duration: 0.2,
        ease: "power2.out"
      })
      // Animate dots appearing consecutively from right to left with smooth pop-up
      .to({}, {
        duration: 1.5, // Optimized duration
        onStart: function() {
          const dots = circleDotsRef.current?.children;
          if (dots) {
            // Use GSAP for each dot individually for smoother animation
            for (let i = 0; i < dots.length; i++) {
              const reverseIndex = dots.length - 1 - i; // Right to left
              const dot = dots[i] as HTMLElement;
              
              gsap.to(dot, {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.4,
                delay: reverseIndex * 0.15, // Staggered timing
                ease: "back.out(1.7)" // Smooth bounce
              });
            }
          }
        }
      })
      // Brief pause to show complete dots
      .to({}, { duration: 0.5 })
      // FRANCIS curtain effect - Domino from F to S
      .to({}, {
        duration: 1.8,
        onStart: function() {
          const francisLetters = francisTextRef.current?.children;
          if (francisLetters) {
            for (let i = 0; i < francisLetters.length; i++) {
              const letter = francisLetters[i] as HTMLElement;
              
              gsap.to(letter, {
                opacity: 1,
                y: 0, // Slide to final position
                duration: 0.6,
                delay: i * 0.12, // Staggered domino timing F→R→A→N→C→I→S
                ease: "power3.out" // Smooth curtain-like entrance
              });
            }
          }
        }
      })
      // OLIVER curtain effect - Domino from R to O (right to left)
      .to({}, {
        duration: 1.8,
        onStart: function() {
          const oliverLetters = oliverTextRef.current?.children;
          if (oliverLetters) {
            for (let i = 0; i < oliverLetters.length; i++) {
              const reverseIndex = oliverLetters.length - 1 - i; // Start from R (rightmost)
              const letter = oliverLetters[i] as HTMLElement;
              
              gsap.to(letter, {
                opacity: 1,
                y: 0, // Slide to final position
                duration: 0.6,
                delay: reverseIndex * 0.12, // Staggered domino timing R→E→V→I→L→O
                ease: "power3.out" // Smooth curtain-like entrance
              });
            }
          }
        }
      }, "-=1.8")
      // Extended pause to showcase both names
      .to({}, { duration: 1.0 })
      // Step 1: Both texts zoom out and reduce size simultaneously
      .to([francisTextRef.current, oliverTextRef.current], {
        scale: 0.3, // Reduce size significantly
        duration: 0.8,
        ease: "power2.inOut"
      })
      // Step 2: FRANCIS exits to the right, OLIVER exits to the left
      .to(francisTextRef.current, {
        x: () => {
          const viewportWidth = window.innerWidth;
          return viewportWidth; // Move completely off-screen to the right
        },
        opacity: 0,
        duration: 1.0,
        ease: "power2.inOut"
      })
      .to(oliverTextRef.current, {
        x: () => {
          const viewportWidth = window.innerWidth;
          return -viewportWidth; // Move completely off-screen to the left
        },
        opacity: 0,
        duration: 1.0,
        ease: "power2.inOut"
      }, "-=1.0") // Start at the same time as FRANCIS
      // Step 3: Animate dots exit - fade and scale down with stagger
      .to({}, {
        duration: 0.8,
        onStart: function() {
          const dots = circleDotsRef.current?.children;
          if (dots) {
            // Animate dots disappearing from center outward
            for (let i = 0; i < dots.length; i++) {
              const dot = dots[i] as HTMLElement;
              const centerIndex = Math.floor(dots.length / 2);
              const distanceFromCenter = Math.abs(i - centerIndex);
              
              gsap.to(dot, {
                opacity: 0,
                scale: 0,
                y: -20, // Slight upward movement
                duration: 0.4,
                delay: distanceFromCenter * 0.08, // Staggered from center outward
                ease: "back.in(1.7)" // Smooth shrink effect
              });
            }
          }
        }
      }, "-=0.6") // Start while texts are still exiting
      // Step 4: Animate horizontal lines exit - retract from ends toward center
      .to(horizontalLineLeftRef.current, {
        scaleX: 0,
        transformOrigin: "right center", // Retract from right edge
        duration: 0.6,
        ease: "power2.inOut"
      }, "-=0.4") // Start before dots finish
      .to(horizontalLineRightRef.current, {
        scaleX: 0,
        transformOrigin: "left center", // Retract from left edge
        duration: 0.6,
        ease: "power2.inOut"
      }, "-=0.6") // Start at same time as left line
      // Step 5: Brief pause for clean transition
      .to({}, { duration: 0.2 })
      // Step 6: Smooth page flip transition - left to right slide
      .add(() => {
        // Ensure we're still on client side before DOM manipulation
        if (typeof window === 'undefined' || typeof document === 'undefined') return;
        
        // Create page flip overlay - black rectangle that slides from left to right
        const pageFlipOverlay = document.createElement('div');
        pageFlipOverlay.className = 'page-flip-overlay';
        pageFlipOverlay.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 99998;
          pointer-events: none;
          background: rgba(0, 0, 0, 0.95);
          transform: translateX(-100%);
        `;
        
        document.body.appendChild(pageFlipOverlay);
        
        // Phase 1: Slide black rectangle from left to cover the screen
        gsap.to(pageFlipOverlay, {
          x: 0,
          duration: 0.8,
          ease: "power2.inOut"
        });
        
        // Phase 2: Brief pause to establish the "page turn"
        setTimeout(() => {
          // Phase 3: Slide the black rectangle to the right, revealing the new page
          gsap.to(pageFlipOverlay, {
            x: "100%",
            duration: 1.2,
            ease: "power2.out"
          });
        }, 900); // Start sliding away after covering the screen
        
        // Clean up overlay after animation completes
        setTimeout(() => {
          if (pageFlipOverlay && pageFlipOverlay.parentNode) {
            pageFlipOverlay.parentNode.removeChild(pageFlipOverlay);
          }
        }, 2200);
      })
      // Step 7: Final container fade out
      .to(containerRef.current, {
        opacity: 0,
        duration: 0.3,
        delay: 0.8, // Wait for page flip to start revealing
        ease: "power2.out"
      });

    // Cleanup
    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[99999] pointer-events-none"
      style={{ zIndex: 99999, background: 'transparent' }}
    >
      {/* Left Rectangle */}
      <div
        ref={leftRectRef}
        className="absolute top-0 left-0 w-1/2 h-full"
        style={{
          background: "rgba(0, 0, 0, 0.95)"
        }}
      />
      
      {/* Right Rectangle */}
      <div
        ref={rightRectRef}
        className="absolute top-0 right-0 w-1/2 h-full"
        style={{
          background: "rgba(0, 0, 0, 0.95)"
        }}
      />
      
      {/* Center Line - Appears when rectangles meet */}
      <div
        ref={centerLineRef}
        className="absolute top-0 left-1/2 w-[1px] h-full"
        style={{
          background: "rgba(255, 255, 255, 0.8)",
          boxShadow: "0 0 4px rgba(255, 255, 255, 0.5), 0 0 8px rgba(255, 255, 255, 0.3)",
          transform: "translateX(-50%)",
          zIndex: 10
        }}
      />
      
      {/* Complete Horizontal Line - Shows first */}
      <div
        ref={horizontalLineRef}
        className="absolute top-1/2 left-0 w-full h-[1px]"
        style={{
          background: "rgba(255, 255, 255, 0.9)",
          boxShadow: "0 0 6px rgba(255, 255, 255, 0.6), 0 0 12px rgba(255, 255, 255, 0.4)",
          transform: "translateY(-50%)",
          zIndex: 15
        }}
      />
      
      {/* Horizontal Line Left Part - Shows after rip */}
      <div
        ref={horizontalLineLeftRef}
        className="absolute top-1/2 left-0 h-[1px]"
        style={{
          width: "calc(50% - 200px)", // Larger gap for better centering
          background: "rgba(255, 255, 255, 0.9)",
          boxShadow: "0 0 6px rgba(255, 255, 255, 0.6), 0 0 12px rgba(255, 255, 255, 0.4)",
          transform: "translateY(-50%)",
          zIndex: 15
        }}
      />
      
      {/* Horizontal Line Right Part - Shows after rip */}
      <div
        ref={horizontalLineRightRef}
        className="absolute top-1/2 right-0 h-[1px]"
        style={{
          width: "calc(50% - 200px)", // Larger gap for better centering
          background: "rgba(255, 255, 255, 0.9)",
          boxShadow: "0 0 6px rgba(255, 255, 255, 0.6), 0 0 12px rgba(255, 255, 255, 0.4)",
          transform: "translateY(-50%)",
          zIndex: 15
        }}
      />
      
      {/* Circle Dots - Appear from right to left in the gap */}
      <div
        ref={circleDotsRef}
        className="absolute top-1/2 left-1/2"
        style={{
          transform: "translate(-50%, -50%)",
          zIndex: 20,
          display: "flex",
          gap: "40px", // Much larger spacing between dots
          alignItems: "center"
        }}
      >
        {/* Create 5 circle dots */}
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.9)",
              boxShadow: "0 0 8px rgba(255, 255, 255, 0.6), 0 0 16px rgba(255, 255, 255, 0.3)",
              opacity: 0
            }}
          />
        ))}
      </div>
      
      {/* FRANCIS Text - Domino effect from F to S */}
      <div
        ref={francisTextRef}
        className={`absolute top-4 left-1/2 ${localGotham.className}`}
        style={{
          transform: "translateX(-50%)",
          color: "rgba(255, 255, 255, 0.95)",
          fontSize: "clamp(8rem, 15vw, 20rem)", // Massive responsive font
          fontWeight: "bold",
          letterSpacing: "0.02em", // Much tighter spacing
          zIndex: 25,
          whiteSpace: "nowrap",
          display: "flex"
        }}
      >
        {"FRANCIS".split("").map((letter, i) => (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: 0
            }}
          >
            {letter}
          </span>
        ))}
      </div>
      
      {/* OLIVER Text - Domino effect from R to O */}
      <div
        ref={oliverTextRef}
        className={`absolute bottom-4 left-1/2 ${localGotham.className}`}
        style={{
          transform: "translateX(-50%)",
          color: "rgba(255, 255, 255, 0.95)",
          fontSize: "clamp(8rem, 15vw, 20rem)", // Massive responsive font
          fontWeight: "bold",
          letterSpacing: "0.02em", // Much tighter spacing
          zIndex: 25,
          whiteSpace: "nowrap",
          display: "flex"
        }}
      >
        {"OLIVER".split("").map((letter, i) => (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: 0
            }}
          >
            {letter}
          </span>
        ))}
      </div>
    </div>
  );
}
