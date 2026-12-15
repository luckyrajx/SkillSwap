import React, { useEffect, useRef } from 'react';

/**
 * Lightweight, GPU-composited ambient backdrop behind the SkillSwap workspace.
 * Uses pure CSS radial lighting and subtle floating 3D-styled glass accents on md+ viewports.
 * Strictly pointer-events-none so it never blocks navigation, forms, tables, or buttons.
 */
export const AmbientWorkspaceBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 lg:left-60 pointer-events-none select-none overflow-hidden z-0"
    >
      {/* Coordinated soft ambient lighting washes */}
      <div className="ss-ambient-wash ss-ambient-wash-teal" />
      <div className="ss-ambient-wash ss-ambient-wash-indigo" />

      {/* Subtle architectural perspective grid whisper (desktop/tablet only) */}
      <div className="hidden md:block ss-ambient-grid" />

      {/* Restrained floating glass accents near outer edges, away from dense tables/forms */}
      <div className="hidden md:block ss-ambient-orb ss-ambient-orb-1" />
      <div className="hidden lg:block ss-ambient-orb ss-ambient-orb-2" />
    </div>
  );
};

/**
 * Hero 3D Knowledge & Credit Exchange Stage:
 * - Perspective 3D container with slowly rotating orbital rings, glass-like spheres,
 *   floating geometric prisms, glowing light particles, and connected peer-exchange nodes.
 * - Gentle desktop cursor parallax via CSS custom properties (--ss-px, --ss-py) throttled with rAF.
 * - Simplified on mobile, completely static under prefers-reduced-motion.
 */
export const Hero3DScene: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    if (reducedMotionQuery.matches || !finePointerQuery.matches) {
      return;
    }

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const applyParallax = () => {
      rafId = 0;
      el.style.setProperty('--ss-px', targetX.toFixed(3));
      el.style.setProperty('--ss-py', targetY.toFixed(3));
    };

    const handlePointerMove = (e: PointerEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      // Normalized -1..1 clamped subtly around center
      targetX = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));

      if (!rafId) {
        rafId = window.requestAnimationFrame(applyParallax);
      }
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyParallax);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="ss-hero-3d-stage pointer-events-none select-none"
    >
      {/* Ambient soft glow pools inside hero */}
      <div className="ss-hero-glow ss-hero-glow-primary" />
      <div className="ss-hero-glow ss-hero-glow-secondary hidden sm:block" />

      {/* Back depth parallax layer: Connected knowledge & skill-exchange network */}
      <div className="ss-parallax-back">
        <svg
          viewBox="0 0 320 260"
          className="w-full h-full text-[#0F766E] ss-hero-network"
          fill="none"
        >
          {/* Connection arcs representing peer-to-peer skill sharing */}
          <path
            d="M48 168 C 96 110, 148 84, 212 72"
            stroke="url(#ss-node-grad)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            strokeOpacity="0.45"
          />
          <path
            d="M212 72 C 254 106, 266 154, 232 204"
            stroke="url(#ss-node-grad-2)"
            strokeWidth="1.25"
            strokeOpacity="0.4"
          />
          <path
            d="M92 212 C 138 198, 184 186, 232 204"
            stroke="url(#ss-node-grad)"
            strokeWidth="1.15"
            strokeDasharray="3 4"
            strokeOpacity="0.38"
          />
          <path
            d="M144 134 L 212 72 M144 134 L 232 204 M144 134 L 48 168"
            stroke="#0D9488"
            strokeWidth="1"
            strokeOpacity="0.22"
          />

          {/* Glowing network node vertices */}
          <circle cx="212" cy="72" r="4.5" fill="#0D9488" fillOpacity="0.65" />
          <circle cx="212" cy="72" r="9" stroke="#0D9488" strokeOpacity="0.25" strokeWidth="1" />

          <circle cx="144" cy="134" r="5" fill="#4F46E5" fillOpacity="0.5" />
          <circle cx="144" cy="134" r="10.5" stroke="#4F46E5" strokeOpacity="0.2" strokeWidth="1" />

          <circle cx="232" cy="204" r="4" fill="#059669" fillOpacity="0.58" />
          <circle cx="48" cy="168" r="3.5" fill="#0F766E" fillOpacity="0.45" />
          <circle cx="92" cy="212" r="3" fill="#4F46E5" fillOpacity="0.4" />

          <defs>
            <linearGradient id="ss-node-grad" x1="48" y1="168" x2="212" y2="72" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0D9488" />
              <stop offset="1" stopColor="#4F46E5" />
            </linearGradient>
            <linearGradient id="ss-node-grad-2" x1="212" y1="72" x2="232" y2="204" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4F46E5" />
              <stop offset="1" stopColor="#059669" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Mid 3D perspective assembly: Tilted rotating orbital rings + center glass core */}
      <div className="ss-parallax-mid">
        <div className="ss-3d-cluster">
          <div className="ss-3d-ring ss-3d-ring-outer" />
          <div className="ss-3d-ring ss-3d-ring-inner hidden sm:block" />
          <div className="ss-3d-sphere ss-3d-sphere-core" />
        </div>
      </div>

      {/* Foreground depth parallax layer: Glass spheres, 3D prisms & glowing particles */}
      <div className="ss-parallax-front">
        <div className="ss-3d-sphere ss-3d-sphere-accent" />
        <div className="hidden sm:block ss-3d-prism ss-3d-prism-teal" />
        <div className="hidden md:block ss-3d-prism ss-3d-prism-indigo" />

        {/* Soft glowing particles */}
        <span className="ss-particle ss-particle-1" />
        <span className="ss-particle ss-particle-2" />
        <span className="hidden sm:block ss-particle ss-particle-3" />
        <span className="hidden md:block ss-particle ss-particle-4" />
      </div>
    </div>
  );
};

/**
 * 3D continuously rotating gold time-credit coin (Y-axis spin).
 * Automatic on mount, GPU-composited, pointer-events-none, and reduced-motion safe.
 */
export const SpinningGoldCoin: React.FC = () => {
  const emblem = (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 text-[#78350F] drop-shadow-[0_1px_0_rgba(254,243,199,0.8)]"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14.5 7.75A4.75 4.75 0 0 0 7.25 12a4.75 4.75 0 0 0 7.25 4.25"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M12 5.25V7.25M12 16.75V18.75"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );

  return (
    <span className="ss-coin-stage pointer-events-none select-none" aria-hidden="true">
      <span className="ss-coin-spinner">
        <span className="ss-coin-rim" />
        <span className="ss-coin-face ss-coin-face-front">{emblem}</span>
        <span className="ss-coin-face ss-coin-face-back">{emblem}</span>
      </span>
    </span>
  );
};
