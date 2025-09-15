"use client"

import Image from "next/image"
import type { FC } from "react"
import { useState, useRef, useEffect } from "react"
import { gsap } from "gsap"

interface StyledImageProps {
  src?: string
  alt: string
  width?: number
  height?: number
  className?: string
}



const StyledImage: FC<StyledImageProps> = ({ src, alt, width = 350, height = 450, className = "" }) => {
  const [isMounted, setIsMounted] = useState(false);
  
  // Refs for GSAP animations
  const containerRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  const decorationsRef = useRef<HTMLDivElement>(null);

  // Handle client-side mounting to prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Initialize simple hover effect
  useEffect(() => {
    if (!isMounted) return; // Only run after component is mounted
    
    const container = containerRef.current;
    const imageContainer = imageContainerRef.current;
    const background = backgroundRef.current;
    const decorations = decorationsRef.current;

    if (!container || !imageContainer || !background || !decorations) {
      console.warn('StyledImage: Missing refs for hover effect');
      return;
    }

    console.log('StyledImage: Initializing hover effect');

    // Set initial transforms for 3D effect
    gsap.set([imageContainer, background, decorations], {
      rotationX: 0,
      rotationY: 0,
      transformOrigin: "center center",
      transformStyle: "preserve-3d"
    });

    // Test GSAP is working
    console.log('StyledImage: Testing GSAP animation...');
    gsap.to(imageContainer, {
      scale: 1.01,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: "power2.inOut",
      onComplete: () => console.log('StyledImage: GSAP test complete')
    });

    // Enhanced hover animations with better feedback
    const handleMouseEnter = () => {
      console.log('StyledImage: Mouse enter - starting hover animation');
      gsap.killTweensOf([imageContainer, background, decorations]); // Kill any existing animations
      gsap.to([imageContainer, background, decorations], {
        rotationX: 4,
        rotationY: -8,
        duration: 0.4,
        ease: "power2.out",
        force3D: true // Force hardware acceleration
      });
    };

    const handleMouseLeave = () => {
      console.log('StyledImage: Mouse leave - returning to neutral');
      gsap.killTweensOf([imageContainer, background, decorations]); // Kill any existing animations
      gsap.to([imageContainer, background, decorations], {
        rotationX: 0,
        rotationY: 0,
        duration: 0.4,
        ease: "power2.out",
        force3D: true // Force hardware acceleration
      });
    };

    container.addEventListener('mouseenter', handleMouseEnter);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isMounted]);



  // Render a simple fallback during SSR to prevent hydration mismatch
  if (!isMounted) {
    return (
      <div
        className={`styled-image-container relative group w-fit mx-auto ${className}`}
        style={{ 
          width: width + 16, 
          height: height + 16, 
          overflow: "visible",
          perspective: "1000px"
        }}
      >
        {/* Simple fallback image during SSR */}
        <div
          className="absolute z-10 shadow-md"
          style={{
            width: width,
            height: height,
            left: 0,
            top: 0,
          }}
        >
          <Image
            src={src || "/profile4.jpeg"}
            alt={alt}
            width={width}
            height={height}
            className="w-full h-full object-cover filter grayscale"
            priority
          />
        </div>
        
        {/* Background rectangle */}
        <div
          className="absolute z-0"
          style={{
            width: width,
            height: height,
            left: 16,
            top: 16,
            background: "#C3C3C3",
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`styled-image-container relative group w-fit mx-auto ${className}`}
      style={{ 
        width: width + 16, 
        height: height + 16, 
        overflow: "visible",
        perspective: "1000px",
        transformStyle: "preserve-3d"
      }}
    >
      {/* Arrow pointing to image */}
      <div className="absolute -left-65 bottom-60 w-80 h-80 z-20 hidden lg:block xl:block">
        <Image
          src="/22.png"
          alt="Arrow pointing to image"
          width={400}
          height={400}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Background rectangle (GSAP animated) */}
      <div
        ref={backgroundRef}
        className="absolute z-0"
        style={{
          width: width,
          height: height,
          left: 16,
          top: 16,
          background: "#C3C3C3",
        }}
      />

      {/* Main image container (GSAP animated) */}
      <div
        ref={imageContainerRef}
        className="absolute z-10 shadow-md overflow-hidden"
        style={{
          width: width,
          height: height,
          left: 0,
          top: 0,
        }}
      >
        <Image
          src={src || "/profile4.jpeg"}
          alt={alt}
          width={width}
          height={height}
          className="w-full h-full object-cover filter grayscale"
        />
      </div>

      {/* Decorations (GSAP animated) */}
      <div 
        ref={decorationsRef}
        className="styled-image-decorations pointer-events-none absolute"
        style={{
          width: width,
          height: height,
          left: 0,
          top: 0,
          zIndex: 30,
        }}
      >
        <div className="absolute top-80 left-[-20px] w-10 h-10 rotate-60 bg-[#7DB1FF] z-20"></div>
        <div className="absolute top-80 left-[-26px] w-9 h-9 rotate-50 outline outline-black outline-2 z-20"></div>
        <div className="absolute top-20 right-[-12px] rounded-full w-9 h-9 bg-[#7D7D7D] z-20"></div>
        <div className="absolute top-18 right-[-16px] w-9 h-9 z-20">
          <svg width="100%" height="100%" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="transparent"
              stroke="black"
              strokeWidth="10"
              strokeDasharray="270 90"
              strokeDashoffset="0"
              transform="rotate(-200, 50, 50)"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default StyledImage
