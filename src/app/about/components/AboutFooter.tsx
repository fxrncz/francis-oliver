"use client";

import AnimatedText from "@/components/AnimatedText";

interface AboutFooterProps {
  showAnimations: boolean;
}

export default function AboutFooter({ showAnimations }: AboutFooterProps) {
  return (
    <>
      {/* Bottom-left corner text */}
      <div className="hidden lg:block absolute bottom-8 left-8 z-10 select-none cursor-default">
        <AnimatedText delay={0.8} trigger={showAnimations} direction="up" className="text-sm font-medium text-black">
          DEVELOPER
        </AnimatedText>
      </div>

      {/* Bottom-right corner text */}
      <div className="hidden lg:block absolute bottom-8 right-8 z-10 select-none cursor-default">
        <AnimatedText delay={1.0} trigger={showAnimations} direction="up" className="text-sm text-black">
          Buy Me A Coffee
        </AnimatedText>
      </div>
    </>
  );
}
