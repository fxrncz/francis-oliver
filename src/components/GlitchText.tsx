"use client";

import React, { useState, useEffect, useRef } from 'react';

interface GlitchWordProps {
  word: string;
  className?: string;
  glitchChars?: string;
  speed?: number;
  intensity?: number;
}

const GlitchWord: React.FC<GlitchWordProps> = ({
  word,
  className = '',
  glitchChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?',
  speed = 50,
  intensity = 3
}) => {
  const [displayWord, setDisplayWord] = useState(word);
  const [isGlitching, setIsGlitching] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const originalWord = useRef(word);

  // Update original word when prop changes
  useEffect(() => {
    originalWord.current = word;
    if (!isGlitching) {
      setDisplayWord(word);
    }
  }, [word, isGlitching]);

  const getRandomChar = () => {
    return glitchChars[Math.floor(Math.random() * glitchChars.length)];
  };

  const scrambleWord = () => {
    const chars = originalWord.current.split('');
    const scrambledChars = chars.map((char) => {
      // Only scramble a percentage of characters based on intensity
      if (Math.random() < intensity / 10) {
        return getRandomChar();
      }
      return char;
    });
    
    return scrambledChars.join('');
  };

  const startGlitch = () => {
    if (isGlitching) return;
    
    setIsGlitching(true);
    let iterations = 0;
    const maxIterations = 12; // Number of glitch frames
    
    intervalRef.current = setInterval(() => {
      if (iterations < maxIterations) {
        setDisplayWord(scrambleWord());
        iterations++;
      } else {
        // Gradually restore original word
        const restoreIteration = iterations - maxIterations;
        const totalRestoreFrames = 6;
        
        if (restoreIteration < totalRestoreFrames) {
          const progress = restoreIteration / totalRestoreFrames;
          const chars = originalWord.current.split('');
          const restoredChars = chars.map((char, index) => {
            // Gradually restore characters from left to right
            const charProgress = (index / chars.length);
            if (progress > charProgress) {
              return char;
            } else {
              return Math.random() < 0.3 ? getRandomChar() : char;
            }
          });
          
          setDisplayWord(restoredChars.join(''));
          iterations++;
        } else {
          // Animation complete
          setDisplayWord(originalWord.current);
          setIsGlitching(false);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }
      }
    }, speed);
  };

  const stopGlitch = () => {
    // Don't interrupt if currently glitching, let it complete
    if (!isGlitching) return;
    
    // Clear any existing timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Allow current glitch to finish, then restore
    timeoutRef.current = setTimeout(() => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setDisplayWord(originalWord.current);
      setIsGlitching(false);
    }, 150);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <span
      className={`inline-block cursor-pointer transition-all duration-100 ${className}`}
      onMouseEnter={startGlitch}
      onMouseLeave={stopGlitch}
      style={{
        fontFamily: 'inherit'
      }}
    >
      {displayWord}
    </span>
  );
};

interface GlitchTextProps {
  children: string;
  className?: string;
  glitchChars?: string;
  speed?: number;
  intensity?: number;
}

const GlitchText: React.FC<GlitchTextProps> = ({
  children,
  className = '',
  glitchChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?',
  speed = 50,
  intensity = 3
}) => {
  // Split text into words and preserve spaces
  const words = children.split(/(\s+)/);
  
  return (
    <span className={className}>
      {words.map((segment: string, index: number) => {
        // If it's whitespace, render as-is
        if (/^\s+$/.test(segment)) {
          return <span key={index}>{segment}</span>;
        }
        
        // If it's a word, wrap it with GlitchWord
        return (
          <GlitchWord
            key={index}
            word={segment}
            glitchChars={glitchChars}
            speed={speed}
            intensity={intensity}
          />
        );
      })}
    </span>
  );
};

export default GlitchText;
