"use client";

import { useEffect } from "react";

export default function Background() {
  useEffect(() => {
    if (window.VANTA) {
      const vantaEffect = window.VANTA.WAVES({
        el: document.body,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 0.00,
        minWidth: 0.00,
        scale: 1.00,
        scaleMobile: 1.00,
        color: 0x000000,
        shininess: 20.00,
      });
      return () => {
        if (vantaEffect) vantaEffect.destroy();
      };
    }
  }, []);

  return null;
}
