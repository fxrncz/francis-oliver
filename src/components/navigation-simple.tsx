"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { gsap } from "gsap";
import PageTransition from "./PageTransition";
import AnimatedText from "./AnimatedText";

interface NavigationProps {
  isPageLoaderActive?: boolean;
}

export default function Navigation({ isPageLoaderActive = false }: NavigationProps) {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showAnimations, setShowAnimations] = useState(false);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Skip navigation animation on About page but still show text animations
    if (pathname === '/about') {
      if (logoRef.current && navRef.current) {
        gsap.set([logoRef.current, navRef.current], { 
          opacity: 1, 
          y: 0 
        });
      }
      setShowAnimations(true);
      return;
    }
    
    // Initial state - navigation completely hidden initially
    if (logoRef.current && navRef.current) {
      gsap.set([logoRef.current, navRef.current], { 
        opacity: 0, 
        y: -30 
      });

      // Determine delay based on whether PageLoader is active
      const delay = isPageLoaderActive ? 8.5 : 0.2;
      
      // Navigation entrance
      const tl = gsap.timeline({ delay });
      
      // Logo appears first with a subtle bounce
      tl.to(logoRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "back.out(1.7)"
      })
      // Navigation menu follows
      .to(navRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out"
      }, "-=0.4")
      .call(() => {
        setShowAnimations(true);
      });
    }
  }, [isPageLoaderActive, pathname]);

  const handleAboutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (pathname === '/about') return;
    
    // Get all components to animate out
    const navigation = document.querySelector('[data-navigation]');
    const verticalTickers = document.querySelector('[data-vertical-tickers]');
    const bodySection = document.querySelector('[data-body-section]');
    const footer = document.querySelector('[data-footer]');

    // Create timeline for coordinated exit animations
    const tl = gsap.timeline({
      onComplete: () => {
        setIsTransitioning(true);
      }
    });

    // Navigation slides up
    if (navigation) {
      tl.to(navigation, {
        y: '-100%',
        duration: 0.4,
        ease: "power2.in"
      }, 0);
    }

    // VerticalTickers fade and slide horizontally
    if (verticalTickers) {
      tl.to(verticalTickers, {
        opacity: 0,
        x: '-50px',
        duration: 0.5,
        ease: "power2.in"
      }, 0.1);
    }

    // BodySection (including BackgroundLines) slides down and fades
    if (bodySection) {
      tl.to(bodySection, {
        y: '50px',
        opacity: 0,
        duration: 0.6,
        ease: "power2.in"
      }, 0.2);
    }

    // Footer slides down (last)
    if (footer) {
      tl.to(footer, {
        y: '100%',
        duration: 0.5,
        ease: "power2.in"
      }, 0.3);
    }

    // If no components found, proceed directly
    if (!navigation && !verticalTickers && !bodySection && !footer) {
      setIsTransitioning(true);
    }
  };

  const handleTransitionComplete = () => {
    router.push('/about');
    setTimeout(() => {
      setIsTransitioning(false);
    }, 200);
  };

  return (
    <>
      <PageTransition 
        isActive={isTransitioning} 
        onComplete={handleTransitionComplete}
      />
      <nav data-navigation className="fixed inset-x-0 top-0 w-full py-10 bg-[#F6F6F6] z-[9999] overflow-hidden">
        <div className="w-full relative z-10">
          <div className="flex items-center justify-between max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Left - Logo */}
            <Link
              ref={logoRef}
              href="/"
              className="text-2xl font-bold text-black"
            >
              <AnimatedText delay={0.2} trigger={showAnimations}>
                Francis Oliver
              </AnimatedText>
            </Link>
            
            {/* Desktop Nav */}
            <div ref={navRef} className="hidden items-center md:flex">
              <div className="flex items-center gap-16 mr-14">
                <Link href="/" className={`text-base transition-colors ${pathname === '/' ? 'text-black font-semibold' : 'text-[#202020] hover:text-black'}`}>
                  <AnimatedText delay={0.4} trigger={showAnimations}>
                    Home
                  </AnimatedText>
                </Link>
                <button onClick={handleAboutClick} className={`text-base transition-colors ${pathname === '/about' ? 'text-black font-semibold' : 'text-[#202020] hover:text-black'} cursor-pointer`}>
                  <AnimatedText delay={0.5} trigger={showAnimations}>
                    About me
                  </AnimatedText>
                </button>
                <Link href="/projects" className={`text-base transition-colors ${pathname === '/projects' ? 'text-black font-semibold' : 'text-[#202020] hover:text-black'}`}>
                  <AnimatedText delay={0.6} trigger={showAnimations}>
                    My Projects
                  </AnimatedText>
                </Link>
              </div>
              <Link
                href="https://buymeacoffee.com/fxrncz"
                className="bg-black text-white px-5 py-5 min-w-[120px] text-center text-base border-2 border-black transition-all duration-300 ease-out hover:bg-[#f3ff5e] hover:text-black hover:scale-105 hover:shadow-lg"
              >
                <AnimatedText delay={0.7} trigger={showAnimations}>
                  Buy Me A Coffee
                </AnimatedText>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
