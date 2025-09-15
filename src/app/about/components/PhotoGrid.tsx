"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { localGeorgia, georama } from "@/app/fonts";

interface PhotoGridProps {
  trigger?: boolean;
}

export default function PhotoGrid({ trigger = false }: PhotoGridProps) {
  const mobileContainerRef = useRef<HTMLDivElement>(null);
  const tabletContainerRef = useRef<HTMLDivElement>(null);
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  
  // Animation state management
  const [clickedImage, setClickedImage] = useState<string | null>(null);
  const [animationPhase, setAnimationPhase] = useState<'initial' | 'image-clicked' | 'text-shown'>('initial');
  const [showBiography, setShowBiography] = useState(false);

  useEffect(() => {
    // Always set initial hidden state on mount - images start far outside left window
    const allImages = [
      ...(mobileContainerRef.current?.querySelectorAll('[data-photo]') || []),
      ...(tabletContainerRef.current?.querySelectorAll('[data-photo]') || []),
      ...(desktopContainerRef.current?.querySelectorAll('[data-photo]') || [])
    ];

    if (allImages.length > 0) {
      // Set initial state - images far outside window with dramatic rotation
      gsap.set(allImages, {
        opacity: 0,
        scale: 0.4,
        rotation: -360,
        x: -window.innerWidth - 200, // Far outside left edge of window
        y: (Math.random() - 0.5) * 200, // Random vertical offset for natural feel
        transformOrigin: "center center"
      });
    }
  }, []); // Run once on mount

  useEffect(() => {
    if (!trigger) return;

    // Get all image containers from all layouts
    const allImages = [
      ...(mobileContainerRef.current?.querySelectorAll('[data-photo]') || []),
      ...(tabletContainerRef.current?.querySelectorAll('[data-photo]') || []),
      ...(desktopContainerRef.current?.querySelectorAll('[data-photo]') || [])
    ];

    if (allImages.length === 0) return;

    // Create sophisticated swirl-in animations
    const tl = gsap.timeline();

    allImages.forEach((image, index) => {
      // Create sophisticated multi-phase swirl animation
      const imageTimeline = gsap.timeline();
      
      // Phase 1: Enter from far left with initial spiral
      imageTimeline.to(image, {
        opacity: 1,
        x: -window.innerWidth * 0.7,
        y: (Math.random() - 0.5) * 150,
        rotation: -180,
        scale: 0.6,
        duration: 0.6,
        ease: "power2.out"
      })
      // Phase 2: Mid-spiral with dramatic arc
      .to(image, {
        x: -window.innerWidth * 0.4,
        y: (Math.random() - 0.5) * 100,
        rotation: -90,
        scale: 0.8,
        duration: 0.6,
        ease: "power1.inOut"
      })
      // Phase 3: Final approach with elegant settling
      .to(image, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        duration: 0.6,
        ease: "power3.out"
      });
      
      // Add this image timeline to main timeline with stagger
      tl.add(imageTimeline, index * 0.15);
    });

  }, [trigger]);

  // Handle image click for animations
  const handleImageClick = (imageType: string, imageElement: HTMLElement) => {
    if (animationPhase !== 'initial') return;
    
    // Get all image containers for the current layout
    const currentContainer = window.innerWidth >= 1024 ? desktopContainerRef.current :
                           window.innerWidth >= 640 ? tabletContainerRef.current :
                           mobileContainerRef.current;
    if (!currentContainer) return;
    
    const allImages = Array.from(currentContainer.querySelectorAll('[data-photo]')) as HTMLElement[];
    const clickedImageElement = imageElement;
    const otherImages = allImages.filter(img => img !== clickedImageElement);
    
    if (imageType === 'profile4') {
      setClickedImage(imageType);
      setAnimationPhase('image-clicked');
      
      // Create timeline for Phase 2 and Phase 3
      const tl = gsap.timeline();
      // Compute dynamic scale so the second image matches first image's final size
      let targetScale: number = 1.4;
      try {
        const firstImageEl = currentContainer.querySelector('img[alt="Profile 4"]') as HTMLElement | null;
        const firstContainer = firstImageEl ? (firstImageEl.closest('[data-photo]') as HTMLElement | null) : null;
        const firstHeight = firstContainer?.getBoundingClientRect().height || 0;
        const clickedHeight = (clickedImageElement as HTMLElement).getBoundingClientRect().height || 0;
        if (firstHeight > 0 && clickedHeight > 0) {
          targetScale = (firstHeight * 1.4) / clickedHeight;
        }
      } catch {}
      
      // Phase 2: Animate clicked image to center and enlarge
      tl.to(clickedImageElement, {
        x: window.innerWidth * -0.1, // Move closer to center
        y: window.innerHeight * 0.08, // Move slightly down from center
        scale: 1.4,
        zIndex: 50,
        duration: 1.2,
        ease: "power3.inOut",
        onComplete: () => {
          // Show colored version of the image and disable hover
          const coloredImage = clickedImageElement.querySelector('[alt*="Colored"]') as HTMLElement;
          if (coloredImage) {
            gsap.to(coloredImage, { opacity: 1, duration: 0.5 });
          }
          
          // Disable hover effects on the clicked image
          clickedImageElement.classList.add('no-hover');
          const imageContainer = clickedImageElement.querySelector('div');
          if (imageContainer) {
            imageContainer.classList.remove('group-hover:scale-105');
            imageContainer.style.transform = 'scale(1)';
          }
          
          // Disable shadow hover effects on both images
          const allImagesInContainer = clickedImageElement.querySelectorAll('img');
          allImagesInContainer.forEach(img => {
            img.classList.remove('group-hover:shadow-2xl');
            img.style.boxShadow = 'none';
          });
          
          setAnimationPhase('text-shown');
          setShowBiography(true);
          
          // Show close controls below image
          setTimeout(() => {
            showCloseControls(clickedImageElement);
          }, 500);
        }
      })
      
      // Phase 3: Move other images to bottom (parallel with Phase 2)
      .to(otherImages, {
        y: window.innerHeight * 0.6, // Move to bottom
        scale: 0.7,
        opacity: 0.6,
        duration: 1.0,
        ease: "power2.inOut",
        stagger: 0.1
      }, 0.2); // Start slightly after the main image starts moving
    } else if (imageType === 'profile1') {
      setClickedImage(imageType);
      setAnimationPhase('image-clicked');
      
      const tl = gsap.timeline();
      
      // Compute scale so final size matches first image's clicked size
      let targetScale: number = 1.4;
      try {
        const firstImageEl = currentContainer.querySelector('img[alt="Profile 4"]') as HTMLElement | null;
        const firstContainer = firstImageEl ? (firstImageEl.closest('[data-photo]') as HTMLElement | null) : null;
        const firstHeight = firstContainer?.getBoundingClientRect().height || 0;
        const clickedHeight = (clickedImageElement as HTMLElement).getBoundingClientRect().height || 0;
        if (firstHeight > 0 && clickedHeight > 0) {
          targetScale = (firstHeight * 1.4) / clickedHeight;
        }
      } catch {}

             // Move clicked second image to left-side position
       tl.to(clickedImageElement, {
         x: window.innerWidth * -0.25,
         y: window.innerHeight * 0.08,
        scale: targetScale,
        zIndex: 50,
        duration: 1.2,
        ease: 'power3.inOut',
        onComplete: () => {
          const coloredImage = clickedImageElement.querySelector('[alt*="Colored"]') as HTMLElement;
          if (coloredImage) {
            gsap.to(coloredImage, { opacity: 1, duration: 0.4 });
          }
          clickedImageElement.classList.add('no-hover');
          const imageContainer = clickedImageElement.querySelector('div');
          if (imageContainer) {
            imageContainer.classList.remove('group-hover:scale-105');
            (imageContainer as HTMLElement).style.transform = 'scale(1)';
          }
          const allImagesInContainer = clickedImageElement.querySelectorAll('img');
          allImagesInContainer.forEach(img => {
            img.classList.remove('group-hover:shadow-2xl');
            (img as HTMLElement).style.boxShadow = 'none';
          });
          // Show close controls below the second image as well
          setTimeout(() => {
            showCloseControls(clickedImageElement, 'text-[7px]', 'w-1 h-1', '100px', '0.5px');
          }, 500);
        }
      })
      // Move other images to bottom; make the first (profile4) much smaller and further hidden
      .add(() => {
        const firstImageContainer = otherImages.find(el => el.querySelector('img[alt="Profile 4"]'));
        const otherNonFirst = otherImages.filter(el => el !== firstImageContainer);
        if (otherNonFirst.length) {
          gsap.to(otherNonFirst, {
            y: window.innerHeight * 0.75,
            scale: 0.58,
            opacity: 0.5,
            duration: 1.0,
            ease: 'power2.inOut',
            stagger: 0.1
          });
        }
        if (firstImageContainer) {
          gsap.to(firstImageContainer, {
            y: window.innerHeight * 1.0,
            scale: 0.38,
            opacity: 0.35,
            duration: 1.0,
            ease: 'power2.inOut'
          });
        }
      }, 0.1);
    }
  };

  // Run text animations after overlay mounts, before paint to avoid pop-in
  useLayoutEffect(() => {
    if (!showBiography) return;
    animateTypewriter();
    showCornerLines();
    animateSocialIcons();
  }, [showBiography]);

  // Create three vertical lines in the top-left corner and animate them dropping in
  const showCornerLines = () => {
    const overlay = document.getElementById('bio-overlay');
    if (!overlay) return;
    const existing = document.getElementById('corner-lines');
    if (existing) existing.remove();

    const container = document.createElement('div');
    container.id = 'corner-lines';
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '180px';
    container.style.height = '100vh';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '40'; // above overlay text (z-20) but below close controls (60)
    overlay.appendChild(container);

    const leftOffsets = [48, 84, 120];
    const targetHeights = [420, 360, 520];
    const lines: HTMLDivElement[] = [];
    for (let i = 0; i < 3; i++) {
      const line = document.createElement('div');
      line.style.position = 'absolute';
      line.style.top = '0';
      line.style.left = `${leftOffsets[i]}px`;
      line.style.width = '1px';
      line.style.background = '#1f2937'; // gray-800
      line.style.opacity = '0';
      line.style.height = '0px';
      container.appendChild(line);
      lines.push(line);
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    lines.forEach((line, idx) => {
      tl.to(line, { y: -60, opacity: 0, height: 0, duration: 0 }, 0); // set initial offscreen
      tl.to(line, { y: 0, opacity: 1, height: targetHeights[idx], duration: 0.8 + idx * 0.05 }, idx * 0.06);
    });
  };

  // Typewriter effect for biography text
  const animateTypewriter = () => {
    const biographyText = "I'm Francis Oliver from Marikina City, a passionate and driven college student with a strong vision to create applications that make a meaningful impact on people's lives. Currently self-learning frontend development, I dedicate countless hours to mastering modern tools, frameworks, and best practices that transform ideas into functional, user-friendly web experiences.";
    
    const nameElement = document.getElementById('name-text');
    const textElement = document.getElementById('biography-text');
    const mobileNameElement = document.getElementById('name-text-mobile');
    const mobileTextElement = document.getElementById('biography-text-mobile');
    
    // Animate name with random bars rising from the bottom
    if (nameElement) {
      const barCount = 7;
      const bars: HTMLDivElement[] = [];
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.inset = '0';
      container.style.overflow = 'hidden';
      container.style.pointerEvents = 'none';
      nameElement.style.position = 'relative';
      nameElement.parentElement?.appendChild(container);

      for (let i = 0; i < barCount; i++) {
        const bar = document.createElement('div');
        const widthPercent = 30 + Math.random() * 55; // 30% - 85%
        const leftPercent = Math.max(0, Math.min(100 - widthPercent, Math.random() * 100));
        const heightPx = 6 + Math.floor(Math.random() * 8); // 6 - 13px
        bar.style.position = 'absolute';
        bar.style.left = `${leftPercent}%`;
        bar.style.width = `${widthPercent}%`;
        bar.style.height = `${heightPx}px`;
        bar.style.bottom = '-16px';
        bar.style.background = 'rgba(0,0,0,0.12)';
        bar.style.transform = 'translateY(24px) scaleX(0.8)';
        bar.style.transformOrigin = 'center bottom';
        container.appendChild(bar);
        bars.push(bar);
      }

      const tl = gsap.timeline();
      tl.fromTo(nameElement, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
      tl.to(bars, {
        y: 0,
        opacity: 0.18,
        scaleX: 1,
        duration: 0.55,
        ease: 'power3.out',
        stagger: { each: 0.05, from: 'random' }
      }, 0.05);
      tl.to(bars, { opacity: 0, duration: 0.45, ease: 'power2.out', onComplete: () => container.remove() }, 0.6);
    }
    
    if (textElement) {
      // Random bars rising from bottom for paragraph
      const barCount = 12;
      const bars: HTMLDivElement[] = [];
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.inset = '0';
      container.style.overflow = 'hidden';
      container.style.pointerEvents = 'none';
      textElement.style.position = 'relative';
      textElement.parentElement?.appendChild(container);
      for (let i = 0; i < barCount; i++) {
        const bar = document.createElement('div');
        const widthPercent = 25 + Math.random() * 65; // 25% - 90%
        const leftPercent = Math.max(0, Math.min(100 - widthPercent, Math.random() * 100));
        const heightPx = 6 + Math.floor(Math.random() * 10); // 6 - 15px
        bar.style.position = 'absolute';
        bar.style.left = `${leftPercent}%`;
        bar.style.width = `${widthPercent}%`;
        bar.style.height = `${heightPx}px`;
        bar.style.bottom = '-20px';
        bar.style.background = 'rgba(0,0,0,0.10)';
        bar.style.transform = 'translateY(28px) scaleX(0.85)';
        bar.style.transformOrigin = 'center bottom';
        container.appendChild(bar);
        bars.push(bar);
      }

      const tl = gsap.timeline();
      gsap.set(textElement, { opacity: 0, y: 28 });
      tl.to(textElement, { opacity: 1, y: 0, duration: 0.7, delay: 0.05, ease: 'power3.out' }, 0);
      tl.to(bars, {
        y: 0,
        opacity: 0.14,
        scaleX: 1,
        duration: 0.6,
        ease: 'power3.out',
        stagger: { each: 0.045, from: 'random' }
      }, 0.05);
      tl.to(bars, { opacity: 0, duration: 0.5, ease: 'power2.out', onComplete: () => container.remove() }, 0.65);
    }
    
    // Mobile animations
    if (mobileNameElement) {
      gsap.from(mobileNameElement, {
        y: 20,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out'
      });
    }
    
    if (mobileTextElement) {
      gsap.from(mobileTextElement, {
        y: 28,
        opacity: 0,
        duration: 0.65,
        delay: 0.15,
        ease: 'power3.out'
      });
    }
  };

  // Smooth entrance animation for social icons under the biography
  const animateSocialIcons = () => {
    const overlay = document.getElementById('bio-overlay');
    if (!overlay) return;

    const containers = Array.from(overlay.querySelectorAll('[data-social-icons]')) as HTMLElement[];
    if (containers.length === 0) return;

    containers.forEach(container => {
      const items = Array.from(container.querySelectorAll('a')) as HTMLElement[];
      const line = container.querySelector('.social-line') as HTMLElement | null;
      if (items.length === 0) return;

      const tl = gsap.timeline();
      gsap.set(items, { opacity: 0, y: 12, scale: 0.9 });
      if (line) gsap.set(line, { opacity: 0, scaleX: 0, transformOrigin: 'left center' });

      tl.to(items, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 0.1,
      });

      if (line) {
        tl.to(line, {
          opacity: 1,
          scaleX: 1,
          duration: 0.5,
          ease: 'power3.out',
        }, '-=0.2');
      }
    });
  };

  // Show close controls below the clicked image
  const showCloseControls = (imageElement: HTMLElement, fontSize: string = 'text-xs', dotSize: string = 'w-1.5 h-1.5', lineWidth: string = '180px', lineHeight: string = '0.1px') => {
    // Remove existing close controls
    const existingControls = document.getElementById('close-controls');
    if (existingControls) existingControls.remove();
    
    // Create close controls container (absolute inside image, aligned to right)
    const closeControls = document.createElement('div');
    closeControls.id = 'close-controls';
    closeControls.className = 'absolute flex items-center mt-3';
    closeControls.style.position = 'absolute';
    closeControls.style.top = '100%';
    closeControls.style.right = '0';
    closeControls.style.zIndex = '60'; // above overlay (z-20) and image's content
    closeControls.style.pointerEvents = 'auto';
    
    // Create dot (smaller size)
    const dot = document.createElement('div');
    dot.className = `${dotSize} bg-black rounded-full mr-6`;
    dot.style.pointerEvents = 'none';
    dot.dataset.role = 'close-dot';
    
    // Create close text (smaller font, uppercase with larger gap)
    const closeText = document.createElement('span');
    closeText.textContent = 'CLOSE';
    closeText.className = `${fontSize} ${georama.className} text-gray-800 mr-6 cursor-pointer`;
    closeText.setAttribute('role', 'button');
    closeText.setAttribute('tabindex', '0');
    closeText.dataset.role = 'close-text';
    
    // Create line (much thinner - 0.5px)
    const line = document.createElement('div');
    line.className = 'bg-black';
    line.style.height = lineHeight;
    line.style.width = lineWidth;
    line.style.pointerEvents = 'none';
    line.dataset.role = 'close-line';
    
    closeControls.appendChild(dot);
    closeControls.appendChild(closeText);
    closeControls.appendChild(line);
    
    imageElement.style.position = 'relative';
    imageElement.appendChild(closeControls);
    
    // Bind close handlers only to text
    const closeHandler = (e: Event) => {
      e.stopPropagation();
      resetAnimation();
    };
    closeText.addEventListener('click', closeHandler);
    closeText.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        closeHandler(e);
      }
    });

    // Animate the controls: originate from the RIGHT side
    gsap.set(dot, { scale: 0, transformOrigin: 'right center', opacity: 0, y: 10 });
    gsap.set(closeText, { scaleX: 0.8, opacity: 0, y: 12, transformOrigin: 'right center' });
    gsap.set(line, { scaleX: 0, opacity: 0, transformOrigin: 'right center' });

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to(dot, { opacity: 1, y: 0, duration: 0.35, scale: 1 })
      .to(closeText, { opacity: 1, y: 0, duration: 0.45, scaleX: 1 }, '-=0.15')
      .to(line, { opacity: 1, duration: 0.6, scaleX: 1 }, '-=0.20');

    return closeControls;
  };

  // Reset animation to go back to initial state
  const resetAnimation = () => {
    // Always attempt to reset; idempotent
    const currentContainer = window.innerWidth >= 1024 ? desktopContainerRef.current :
                           window.innerWidth >= 640 ? tabletContainerRef.current :
                           mobileContainerRef.current;
    
    if (!currentContainer) return;
    
    const allImages = Array.from(currentContainer.querySelectorAll('[data-photo]')) as HTMLElement[];
    
    // Remove close controls with fade out animation
    const closeControls = document.getElementById('close-controls');
    if (closeControls) {
      // Unbind any listeners on text to avoid leaks
      const text = closeControls.querySelector('span');
      if (text) {
        const clone = text.cloneNode(true);
        text.parentNode?.replaceChild(clone, text);
      }
      gsap.to(closeControls, {
        opacity: 0,
        y: 8,
        duration: 0.25,
        ease: 'power2.inOut',
        onComplete: () => closeControls.remove()
      });
    }
    
    // Closing animation for Name and Biography, then fade out overlay
    const overlay = document.getElementById('bio-overlay');
    if (overlay) {
      const nameEl = document.getElementById('name-text');
      const paraEl = document.getElementById('biography-text');
      const mobileNameEl = document.getElementById('name-text-mobile');
      const mobileParaEl = document.getElementById('biography-text-mobile');
      const cornerLines = document.getElementById('corner-lines');
      const closeTl = gsap.timeline({ onComplete: () => {
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.3,
          ease: 'power2.out',
          onComplete: () => {
            setShowBiography(false);
            gsap.set(overlay, { clearProps: 'opacity' });
          }
        });
      }});
      if (nameEl) closeTl.to(nameEl, { opacity: 0, y: -12, duration: 0.25, ease: 'power2.in' }, 0);
      if (paraEl) closeTl.to(paraEl, { opacity: 0, y: -10, duration: 0.25, ease: 'power2.in' }, 0.02);
      if (mobileNameEl) closeTl.to(mobileNameEl, { opacity: 0, y: -12, duration: 0.22, ease: 'power2.in' }, 0);
      if (mobileParaEl) closeTl.to(mobileParaEl, { opacity: 0, y: -10, duration: 0.22, ease: 'power2.in' }, 0.02);
      // Close animation for social icons and thin line
      const socialContainers = Array.from(overlay.querySelectorAll('[data-social-icons]')) as HTMLElement[];
      socialContainers.forEach(container => {
        const items = Array.from(container.querySelectorAll('a')) as HTMLElement[];
        const socialLine = container.querySelector('.social-line') as HTMLElement | null;
        if (socialLine) {
          closeTl.to(socialLine, { opacity: 0, scaleX: 0, duration: 0.25, ease: 'power2.in' }, 0.02);
        }
        if (items.length) {
          closeTl.to(items, {
            opacity: 0,
            y: -10,
            scale: 0.96,
            duration: 0.22,
            ease: 'power2.in',
            stagger: { each: 0.05, from: 'end' }
          }, 0.02);
        }
      });
      if (cornerLines) {
        const children = Array.from(cornerLines.children) as HTMLDivElement[];
        closeTl.to(children, { opacity: 0, height: 0, y: -40, duration: 0.35, stagger: 0.05, ease: 'power2.in' }, 0);
        closeTl.add(() => cornerLines.remove(), '>-0.05');
      }
    } else {
      setShowBiography(false);
    }
    
    // Reset colored images to transparent and restore hover effects
    allImages.forEach(img => {
      const coloredImage = img.querySelector('[alt*="Colored"]') as HTMLElement;
      if (coloredImage) {
        gsap.to(coloredImage, { opacity: 0, duration: 0.3 });
      }
      
      // Re-enable hover effects
      img.classList.remove('no-hover');
      const imageContainer = img.querySelector('div');
      if (imageContainer) {
        imageContainer.classList.add('group-hover:scale-105');
        imageContainer.style.transform = '';
      }
      
      // Re-enable shadow hover effects
      const allImagesInContainer = img.querySelectorAll('img');
      allImagesInContainer.forEach(imgElement => {
        imgElement.classList.add('group-hover:shadow-2xl');
        imgElement.style.boxShadow = '';
      });
    });
    
    // Reset all images to their original positions
    gsap.to(allImages, {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      zIndex: 'auto',
      duration: 0.8,
      ease: "power2.inOut",
      stagger: 0.05,
      onComplete: () => {
        setAnimationPhase('initial');
        setClickedImage(null);
      }
    });
  };

  return (
    <div className={`relative w-full h-full min-h-screen ${showBiography ? 'overflow-hidden' : ''}`}>
      {/* Biography Text Overlay */}
      {showBiography && (
        <div id="bio-overlay" className="fixed inset-0 z-20 pointer-events-none">
          {/* Desktop Layout */}
          <div className="hidden lg:block absolute left-1/2 top-1/2 transform -translate-y-1/2 w-[500px] ml-8 -mt-12">
            <div className="relative">
              <h2 
                id="name-text"
                className={`text-3xl font-bold uppercase text-gray-800 mb-4 ${georama.className}`}
              >
                Francis Oliver
              </h2>
              <p 
                id="biography-text"
                className={`text-base leading-relaxed text-gray-800 ${localGeorgia.className}`}
              >
                I'm Francis Oliver from Marikina City, a passionate and driven college student with a strong vision to create applications that make a meaningful impact on people's lives. Currently self-learning frontend development, I dedicate countless hours to mastering modern tools, frameworks, and best practices that transform ideas into functional, user-friendly web experiences.
              </p>
              {/* Social icons under biography - Desktop */}
              <div
                data-social-icons
                className="pointer-events-auto mt-5 flex items-center gap-5"
              >
                <a href="https://github.com/fxrncz" target="_blank" rel="noopener noreferrer" aria-label="GitHub"
                   className="transition-transform duration-300 ease-out hover:scale-110 hover:-translate-y-0.5">
                  <Image src="/github_icon.png" alt="GitHub" width={28} height={28} className="filter brightness-0" />
                </a>
                <a href="https://www.instagram.com/il.ahown" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                   className="transition-transform duration-300 ease-out hover:scale-110 hover:-translate-y-0.5">
                  <Image src="/ig_icon.png" alt="Instagram" width={28} height={28} className="filter brightness-0" />
                </a>
                <a href="https://www.facebook.com/fxrncz" target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                   className="transition-transform duration-300 ease-out hover:scale-110 hover:-translate-y-0.5">
                  <Image src="/fb_icon.png" alt="Facebook" width={28} height={28} className="filter brightness-0" />
                </a>
                <div aria-hidden="true" className="social-line bg-black/80" style={{ height: '0.5px', width: '160px' }} />
              </div>
            </div>
          </div>
          
          {/* Mobile and Tablet Layout */}
          <div className="block lg:hidden absolute bottom-20 left-4 right-4">
            <div className="relative">
              <h2 
                id="name-text-mobile"
                className={`text-2xl font-bold uppercase text-gray-800 mb-3 ${georama.className}`}
              >
                Francis Oliver
              </h2>
              <p 
                id="biography-text-mobile"
                className={`text-sm leading-relaxed text-gray-800 ${localGeorgia.className}`}
              >
                I'm Francis Oliver from Marikina City, a passionate and driven college student with a strong vision to create applications that make a meaningful impact on people's lives. Currently self-learning frontend development, I dedicate countless hours to mastering modern tools, frameworks, and best practices that transform ideas into functional, user-friendly web experiences.
              </p>
              {/* Social icons under biography - Mobile/Tablet */}
              <div
                data-social-icons
                className="pointer-events-auto mt-4 flex items-center gap-5"
              >
                <a href="https://github.com/fxrncz" target="_blank" rel="noopener noreferrer" aria-label="GitHub"
                   className="transition-transform duration-300 ease-out hover:scale-110 hover:-translate-y-0.5">
                  <Image src="/github_icon.png" alt="GitHub" width={26} height={26} className="filter brightness-0" />
                </a>
                <a href="https://www.instagram.com/il.ahown" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                   className="transition-transform duration-300 ease-out hover:scale-110 hover:-translate-y-0.5">
                  <Image src="/ig_icon.png" alt="Instagram" width={26} height={26} className="filter brightness-0" />
                </a>
                <a href="https://www.facebook.com/fxrncz" target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                   className="transition-transform duration-300 ease-out hover:scale-110 hover:-translate-y-0.5">
                  <Image src="/fb_icon.png" alt="Facebook" width={26} height={26} className="filter brightness-0" />
                </a>
                <div aria-hidden="true" className="social-line bg-black/80" style={{ height: '0.5px', width: '130px' }} />
              </div>
            </div>
          </div>
        </div>
      )}
      

      {/* Mobile View - Album Style Layout */}
      <div className="block sm:hidden" ref={mobileContainerRef}>
        <div className="flex flex-col items-center space-y-6 pt-32 px-6 pb-6">
          {/* Top photo - Full width */}
          <div 
            data-photo 
            className="relative w-full max-w-sm h-64 group cursor-pointer"
            onClick={(e) => handleImageClick('profile4', e.currentTarget)}
          >
            <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
              <Image
                src="/profile4.jpeg"
                alt="Profile 4"
                fill
                className="object-cover rounded-lg shadow-lg transition-all duration-500 ease-out group-hover:shadow-2xl"
                priority
              />
              <Image
                src="/coloredprofile4.jpeg"
                alt="Profile 4 Colored"
                fill
                className="object-cover rounded-lg shadow-lg transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                priority
              />
            </div>
          </div>
          
          {/* Middle row - Two photos side by side */}
          <div className="flex space-x-4 w-full max-w-sm">
            <div data-photo className="relative w-1/2 h-48 group cursor-pointer">
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <Image
                  src="/profile2.jpeg"
                  alt="Profile 2"
                  fill
                  className="object-cover rounded-lg shadow-lg transition-all duration-500 ease-out group-hover:shadow-2xl"
                />
                <Image
                  src="/coloredprofile2.jpeg"
                  alt="Profile 2 Colored"
                  fill
                  className="object-cover rounded-lg shadow-lg transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                />
              </div>
            </div>
            <div data-photo className="relative w-1/2 h-48 group cursor-pointer" onClick={(e) => handleImageClick('profile1', e.currentTarget)}>
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <Image
                  src="/profile1.jpeg"
                  alt="Profile 1"
                  fill
                  className="object-cover rounded-lg shadow-lg transition-all duration-500 ease-out group-hover:shadow-2xl"
                />
                <Image
                  src="/coloredprofile1.jpeg"
                  alt="Profile 1 Colored"
                  fill
                  className="object-cover rounded-lg shadow-lg transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                />
              </div>
            </div>
          </div>
          
          {/* Bottom photo - Full width */}
          <div data-photo className="relative w-full max-w-sm h-48 group cursor-pointer">
            <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
              <Image
                src="/profile5.jpeg"
                alt="Profile 5"
                fill
                className="object-cover rounded-lg shadow-lg transition-all duration-500 ease-out group-hover:shadow-2xl"
              />
              <Image
                src="/coloredprofile5.jpeg"
                alt="Profile 5 Colored"
                fill
                className="object-cover rounded-lg shadow-lg transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tablet View - Enhanced Layout */}
      <div className="hidden sm:block lg:hidden" ref={tabletContainerRef}>
        <div className="flex flex-col items-center space-y-8 p-8">
          {/* Top photo - Larger for tablets */}
          <div 
            data-photo 
            className="relative w-96 h-80 group cursor-pointer"
            onClick={(e) => handleImageClick('profile4', e.currentTarget)}
          >
            <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
              <Image
                src="/profile4.jpeg"
                alt="Profile 4"
                fill
                className="object-cover rounded-xl shadow-xl transition-all duration-500 ease-out group-hover:shadow-2xl"
                priority
              />
              <Image
                src="/coloredprofile4.jpeg"
                alt="Profile 4 Colored"
                fill
                className="object-cover rounded-xl shadow-xl transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                priority
              />
            </div>
          </div>
          
          {/* Middle row - Enhanced spacing */}
          <div className="flex space-x-8 w-full max-w-2xl justify-center">
            <div data-photo className="relative w-48 h-56 group cursor-pointer">
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <Image
                  src="/profile2.jpeg"
                  alt="Profile 2"
                  fill
                  className="object-cover rounded-xl shadow-xl transition-all duration-500 ease-out group-hover:shadow-2xl"
                />
                <Image
                  src="/coloredprofile2.jpeg"
                  alt="Profile 2 Colored"
                  fill
                  className="object-cover rounded-xl shadow-xl transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                />
              </div>
            </div>
            <div data-photo className="relative w-48 h-56 group cursor-pointer" onClick={(e) => handleImageClick('profile1', e.currentTarget)}>
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <Image
                  src="/profile1.jpeg"
                  alt="Profile 1"
                  fill
                  className="object-cover rounded-xl shadow-xl transition-all duration-500 ease-out group-hover:shadow-2xl"
                />
                <Image
                  src="/coloredprofile1.jpeg"
                  alt="Profile 1 Colored"
                  fill
                  className="object-cover rounded-xl shadow-xl transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                />
              </div>
            </div>
          </div>
          
          {/* Bottom photo - Enhanced for tablets */}
          <div data-photo className="relative w-80 h-64 group cursor-pointer">
            <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
              <Image
                src="/profile5.jpeg"
                alt="Profile 5"
                fill
                className="object-cover rounded-xl shadow-xl transition-all duration-500 ease-out group-hover:shadow-2xl"
              />
              <Image
                src="/coloredprofile5.jpeg"
                alt="Profile 5 Colored"
                fill
                className="object-cover rounded-xl shadow-xl transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Desktop and Laptop View - 2x2 Grid Layout */}
      <div className="hidden lg:block" ref={desktopContainerRef}>
        <div className="flex flex-col items-center justify-center min-h-screen p-8">
          {/* Top row - Two images side by side */}
          <div className="flex space-x-6 mb-6 items-end">
            {/* Top left image */}
            <div 
              data-photo 
              className="relative w-86 h-96 group cursor-pointer"
              onClick={(e) => handleImageClick('profile4', e.currentTarget)}
            >
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <Image
                  src="/profile4.jpeg"
                  alt="Profile 4"
                  fill
                  className="object-cover transition-all duration-500 ease-out group-hover:shadow-2xl"
                  priority
                />
                <Image
                  src="/coloredprofile4.jpeg"
                  alt="Profile 4 Colored"
                  fill
                  className="object-cover transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                  priority
                />
              </div>
            </div>
            
            {/* Top right image */}
            <div data-photo className="relative w-52 h-56 group cursor-pointer" onClick={(e) => handleImageClick('profile1', e.currentTarget)}>
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <Image
                  src="/profile1.jpeg"
                  alt="Profile 1"
                  fill
                  className="object-cover transition-all duration-500 ease-out group-hover:shadow-2xl"
                />
                <Image
                  src="/coloredprofile1.jpeg"
                  alt="Profile 1 Colored"
                  fill
                  className="object-cover transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                />
              </div>
            </div>
          </div>
         
          {/* Bottom row - Two images side by side */}
          <div className="flex space-x-6">
            {/* Bottom left image */}
            <div data-photo className="relative w-44 h-48 group cursor-pointer">
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <Image
                  src="/profile2.jpeg"
                  alt="Profile 2"
                  fill
                  className="object-cover transition-all duration-500 ease-out group-hover:shadow-2xl"
                />
                <Image
                  src="/coloredprofile2.jpeg"
                  alt="Profile 2 Colored"
                  fill
                  className="object-cover transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                />
              </div>
            </div>
            
            {/* Bottom right image */}
            <div data-photo className="relative w-82 h-86 group cursor-pointer">
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <Image
                  src="/profile5.jpeg"
                  alt="Profile 5"
                  fill
                  className="object-cover transition-all duration-500 ease-out group-hover:shadow-2xl"
                />
                <Image
                  src="/coloredprofile5.jpeg"
                  alt="Profile 5 Colored"
                  fill
                  className="object-cover transition-all duration-500 ease-out group-hover:shadow-2xl opacity-0 group-hover:opacity-100"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
