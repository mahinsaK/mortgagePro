"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const LightRays = dynamic(() => import("./light-rays"), { ssr: false });

export function HeroRays() {
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 640px)");
    const update = () => setShouldAnimate(!motion.matches && !compact.matches);
    update();
    motion.addEventListener("change", update);
    compact.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      compact.removeEventListener("change", update);
    };
  }, []);

  if (!shouldAnimate) return null;

  return (
    <div aria-hidden="true" className="landing-rays">
      <LightRays
        atmosphere={0.25}
        clickPulse={false}
        cursorShadow={false}
        followMouse={false}
        glow={0.5}
        haze={0.3}
        intensity={0.95}
        lightSpread={0.46}
        maxDevicePixelRatio={1.25}
        opacity={0.42}
        rayDensity={0.75}
        rayLength={2.4}
        raysColor="#5285ff"
        raysOrigin="top-right"
        raysSpeed={0.12}
      />
    </div>
  );
}
