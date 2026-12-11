'use client'

import React from 'react'
export function FloatingBackground() {

  return (
    <div className="absolute inset-x-0 top-0 h-screen min-h-[900px] max-h-[1200px] overflow-hidden pointer-events-none select-none z-0" aria-hidden="true">
      {/* 1. 3% Noise Overlay (Fixed to viewport so page height changes never re-rasterize it) */}
      <div
        className="fixed inset-0 opacity-[0.03] mix-blend-multiply z-20 pointer-events-none"
        style={{
          transform: 'translateZ(0)',
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }}
      />

      {/* 2. Soft atmospheric glow behind the right visual (Static GPU-composited: zero CPU/GPU redraws) */}
      <div
        className="absolute top-[8%] right-[-5%] w-[58vw] h-[58vw] max-w-[950px] max-h-[950px] rounded-full bg-gradient-to-br from-[#FF9234]/20 via-[#F79A62]/12 to-transparent blur-[110px] pointer-events-none gpu-accelerated"
        style={{ transform: 'translateZ(0)' }}
      />
    </div>
  )
}
