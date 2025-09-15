"use client";
import { PhotoGrid, AboutHeader, AboutFooter, ThinLineAnimation } from "./components";
import { useState, useEffect } from "react";

export default function About() {
  const [showThinLine, setShowThinLine] = useState(false);
  const [showImageAnimations, setShowImageAnimations] = useState(false);
  const [showTextAnimations, setShowTextAnimations] = useState(false);

  useEffect(() => {
    const thinLineTimer = setTimeout(() => {
      setShowThinLine(true);
    }, 300);
    
    return () => clearTimeout(thinLineTimer);
  }, []);

  const handleThinLineComplete = () => {
    setTimeout(() => {
      setShowImageAnimations(true);
    }, 200);
    
    setTimeout(() => {
      setShowTextAnimations(true);
    }, 1000);
  };

  return (
    <div className="relative min-h-screen bg-[#F6F6F6] select-none cursor-default overflow-hidden">
      <ThinLineAnimation 
        trigger={showThinLine} 
        onComplete={handleThinLineComplete}
      />
      
      <AboutHeader showAnimations={showTextAnimations} />
      <AboutFooter showAnimations={showTextAnimations} />
      
      <main className="relative min-h-screen">
        <PhotoGrid trigger={showImageAnimations} />
      </main>
    </div>
  );
}