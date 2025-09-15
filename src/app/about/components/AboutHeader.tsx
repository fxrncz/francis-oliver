"use client";

import AnimatedText from "@/components/AnimatedText";
import { localGotham } from "@/app/fonts";

interface AboutHeaderProps {
  showAnimations: boolean;
}

export default function AboutHeader({ showAnimations }: AboutHeaderProps) {
  return (
    <>
      {/* Desktop View - Original Design */}
      <div className="hidden lg:block absolute top-8 right-8 text-right z-10 select-none cursor-default">
        <AnimatedText delay={0.2} trigger={showAnimations} direction="down" className={`text-sm text-black mb-2 ${localGotham.className}`}>
          FRANCIS OLIVER
        </AnimatedText>
        <AnimatedText delay={0.4} trigger={showAnimations} direction="down" className="text-5xl font-bold text-black mb-4">
          ABOUT ME
        </AnimatedText>
        <AnimatedText delay={0.6} trigger={showAnimations} direction="down" className="text-lg text-black">
          My Projects
        </AnimatedText>
      </div>

      {/* Mobile View - New Layout */}
      <div className="block lg:hidden">
        {/* Top text - Left and Right positioning for mobile */}
        <div className="absolute top-4 left-8 z-10 select-none cursor-default">
          <AnimatedText delay={0.2} trigger={showAnimations} direction="right" className="text-4xl font-bold text-black">
            FRANCIS OLIVER
          </AnimatedText>
        </div>
        
        <div className="absolute top-4 right-8 text-right z-10 select-none cursor-default">
          <AnimatedText delay={0.4} trigger={showAnimations} direction="left" className={`text-lg font-medium text-black ${localGotham.className}`}>
            About Me
          </AnimatedText>
        </div>
      </div>
    </>
  );
}
