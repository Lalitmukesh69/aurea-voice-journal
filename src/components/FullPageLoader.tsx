import React from 'react';

/**
 * Aurea.ai - 2025 Full Page Skeleton Loader
 * * Design System:
 * - Vibe: Organic, Fading, Warm
 * - Color: Charcoal at 5% opacity (Ink wash)
 * - Animation: Smooth ease-in-out "breath"
 * - Layout: Full viewport, no scroll
 */

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500&family=JetBrains+Mono:wght@300;400&display=swap');

body {
  font-family: 'Inter', sans-serif;
  background-color: #F2F0E9;
  color: #111111;
  margin: 0;
  overflow: hidden; /* Prevent scrolling */
}

/* Texture Overlay */
.noise-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 50;
  opacity: 0.04;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
}

/* Custom Skeleton Animation */
@keyframes breathe {
  0% { opacity: 0.05; }
  50% { opacity: 0.15; }
  100% { opacity: 0.05; }
}

.aurea-skeleton {
  background-color: #1A1A1A;
  animation: breathe 2s ease-in-out infinite; /* Smooth ease-in-out */
}
`;

// --- 1. Base Primitives ---

interface SkeletonProps {
  className?: string;
  width: string;
  height: string;
  radius?: string;
}

const Skeleton = ({ className = '', width, height, radius = "rounded-md" }: SkeletonProps) => (
  <div 
    className={`aurea-skeleton ${radius} ${className}`} 
    style={{ width, height }}
  />
);

// --- 2. Component Patterns ---

const SidebarSkeleton = () => (
  <div className="h-full p-6 flex flex-col border-r border-[#111]/5 bg-[#F2F0E9]">
    {/* Profile */}
    <div className="flex items-center gap-4 mb-12">
      <Skeleton width="40px" height="40px" radius="rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton width="80px" height="12px" />
        <Skeleton width="50px" height="8px" />
      </div>
    </div>

    {/* Nav Items */}
    <div className="space-y-8 flex-1">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton width="20px" height="20px" radius="rounded-md" />
          <Skeleton width="100px" height="12px" />
        </div>
      ))}
    </div>

    {/* Footer */}
    <div className="mt-auto space-y-4">
      <Skeleton width="100%" height="44px" radius="rounded-xl" />
    </div>
  </div>
);

const CardSkeleton = () => (
  <div className="bg-white p-6 rounded-2xl border border-[#111]/5 shadow-sm flex flex-col h-full relative overflow-hidden">
    <div className="flex justify-between items-start mb-6">
      <Skeleton width="60px" height="10px" radius="rounded-full" />
      <Skeleton width="24px" height="24px" radius="rounded-full" />
    </div>
    
    <div className="mb-4 space-y-2">
      <Skeleton width="90%" height="24px" radius="rounded-md" />
      <Skeleton width="40%" height="24px" radius="rounded-md" />
    </div>

    <div className="space-y-3 mt-4 opacity-60 flex-1">
      <Skeleton width="100%" height="10px" />
      <Skeleton width="100%" height="10px" />
      <Skeleton width="80%" height="10px" />
    </div>

    <div className="mt-6 flex gap-2">
      <Skeleton width="50px" height="16px" radius="rounded-full" />
      <Skeleton width="70px" height="16px" radius="rounded-full" />
    </div>
  </div>
);

// --- 3. Full Page Layout ---

const FullPageLoader = () => {
  return (
    <div className="h-screen w-screen bg-[#F2F0E9] flex overflow-hidden relative">
      <style>{styles}</style>
      <div className="noise-overlay"></div>

      {/* Sidebar (Hidden on Mobile) */}
      <div className="hidden md:block w-64 shrink-0 h-full">
        <SidebarSkeleton />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative p-6 md:p-12">
        
        {/* Header Section */}
        <div className="mb-12 flex flex-col items-center md:items-start gap-4 shrink-0">
          <Skeleton width="200px" height="12px" radius="rounded-full" className="mb-2" />
          <Skeleton width="300px" height="48px" radius="rounded-lg" />
        </div>

        {/* Content Grid (Fits screen, no scroll) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-full overflow-hidden pb-6">
          <CardSkeleton />
          <CardSkeleton />
          <div className="hidden lg:block">
            <CardSkeleton />
          </div>
          {/* Add invisible spacers or more cards if screen is very tall, but keeping it minimal for 'screen size' request */}
        </div>

        {/* Bottom Floating Action Bar (Simulated) */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
           <Skeleton width="180px" height="48px" radius="rounded-full" />
        </div>

      </main>
    </div>
  );
};

export default FullPageLoader;
