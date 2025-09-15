"use client"

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { localGeorgia } from "@/app/fonts";

// Loading component to prevent flash
const LoadingFallback = () => (
  <div className="animate-pulse">
    <div className="h-4 bg-gray-200 rounded"></div>
  </div>
);

// Import components that need client-side only rendering
const Navigation = dynamic(() => import("@/components/navigation-simple"), {
  ssr: false,
  loading: () => <LoadingFallback />
});

const BodySection = dynamic(() => import("@/components/bodysection"), {
  ssr: false,
  loading: () => <LoadingFallback />
});

const VerticalTicker = dynamic(() => import("@/components/VerticalTicker"), {
  ssr: false,
});

const Footer = dynamic(() => import("@/components/Footer"), {
  ssr: false,
  loading: () => <LoadingFallback />
});

const CursorFollower = dynamic(() => import("@/components/CursorFollower"), {
  ssr: false,
});

const PageLoader = dynamic(() => import("@/components/PageLoader"), {
  ssr: false,
});

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [shouldShowLoader, setShouldShowLoader] = useState(true); // Default to true for SSR
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Check if this is a fresh page load (not navigation within the app)
    const isNavigationWithinApp = sessionStorage.getItem('hasNavigatedWithinApp') === 'true';
    const hasSeenLoader = sessionStorage.getItem('hasSeenPageLoader');
    
    // Only show PageLoader on fresh page loads, not when navigating within the app
    if (isNavigationWithinApp || hasSeenLoader === 'true') {
      // User is navigating within the app or has already seen the loader
      setIsLoading(false);
      setShouldShowLoader(false);
    } else {
      // Fresh page load - show the loader
      setShouldShowLoader(true);
      // Mark that user has seen the loader and is now navigating within the app
      sessionStorage.setItem('hasSeenPageLoader', 'true');
      sessionStorage.setItem('hasNavigatedWithinApp', 'true');
    }
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  // Helper function to clear session storage and force PageLoader (for development)
  const clearPageLoaderSession = () => {
    sessionStorage.removeItem('hasSeenPageLoader');
    sessionStorage.removeItem('hasNavigatedWithinApp');
    window.location.reload();
  };

  // Add this to window for console access during development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      (window as any).clearPageLoaderSession = clearPageLoaderSession;
      console.log('Development mode: PageLoader will always show. To test session behavior, run clearPageLoaderSession() in console.');
    }
  }, []);

  // Show a simple loading state during SSR/hydration
  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F6F6F6] flex items-center justify-center">
        <div className="text-2xl font-bold text-black">Loading...</div>
      </div>
    );
  }

  return (
    <>
      {/* Cursor Follower - Only show after PageLoader completes */}
      {!isLoading && <CursorFollower />}
      
      {/* Page Loader - Only rendered on client and first visit */}
      {isLoading && shouldShowLoader && <PageLoader onComplete={handleLoadingComplete} />}
      
      {/* Main Content */}
      <div className={`min-h-screen bg-[#F6F6F6] ${isLoading && shouldShowLoader ? "opacity-0" : "opacity-100 transition-opacity duration-300"}`}>
        <Navigation isPageLoaderActive={isLoading && shouldShowLoader} />
        <div data-vertical-tickers className="fixed inset-0 pointer-events-none z-[10000]">
          <VerticalTicker className={localGeorgia.className} position="left">
            DEVELOPER&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;DEVELOPER&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;DEVELOPER
          </VerticalTicker>
          <VerticalTicker className={localGeorgia.className} position="right">
            DEVELOPER&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;DEVELOPER&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;DEVELOPER
          </VerticalTicker>
        </div>
        <main className="relative min-h-screen bg-[#F6F6F6] overflow-hidden"
              style={{ overflowY: 'hidden' }}>
          <div className="relative z-10">
            <BodySection />
          </div>
          <Footer />
        </main>
      </div>
    </>
  );
}
