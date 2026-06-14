/**
 * AnimatedBackground — purely decorative, zero functionality.
 * Renders floating particles and subtle wave lines using CSS only.
 * All animations use CSS keyframes — no canvas, no requestAnimationFrame.
 */

const PARTICLES = [
  // [top%, left%, size px, color rgba, delay s, duration s]
  [8,  12,  3,  'rgba(99,102,241,0.7)',  0,   8 ],
  [15, 78,  2,  'rgba(6,182,212,0.6)',   1.5, 11],
  [25, 45,  2,  'rgba(168,85,247,0.5)',  3,   9 ],
  [35, 88,  3,  'rgba(236,72,153,0.5)',  0.5, 13],
  [48, 22,  2,  'rgba(16,185,129,0.5)',  2,   7 ],
  [55, 65,  3,  'rgba(249,115,22,0.5)',  4,   10],
  [68, 38,  2,  'rgba(99,102,241,0.6)',  1,   12],
  [75, 82,  2,  'rgba(6,182,212,0.4)',   3.5, 8 ],
  [82, 55,  3,  'rgba(168,85,247,0.5)',  0.8, 14],
  [90, 18,  2,  'rgba(236,72,153,0.4)',  2.5, 9 ],
  [12, 55,  2,  'rgba(16,185,129,0.4)',  5,   11],
  [42, 5,   3,  'rgba(249,115,22,0.4)',  1.2, 7 ],
  [60, 95,  2,  'rgba(99,102,241,0.5)',  3.8, 10],
  [28, 30,  2,  'rgba(6,182,212,0.5)',   0.3, 13],
  [72, 70,  3,  'rgba(168,85,247,0.4)',  4.2, 8 ],
] as const

export default function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      {/* Floating star-like particles */}
      {PARTICLES.map(([top, left, size, color, delay, duration], i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            top:    `${top}%`,
            left:   `${left}%`,
            width:  `${size}px`,
            height: `${size}px`,
            borderRadius: '50%',
            background: color as string,
            boxShadow: `0 0 ${size * 3}px ${color}`,
            animation: `twinkle ${duration}s ease-in-out ${delay}s infinite`,
          }}
        />
      ))}

      {/* Drifting large soft blobs */}
      <div style={{
        position: 'absolute', top: '20%', left: '-5%',
        width: 280, height: 280, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%)',
        filter: 'blur(40px)',
        animation: 'drift 22s ease-in-out infinite',
      }}/>
      <div style={{
        position: 'absolute', bottom: '15%', right: '-5%',
        width: 240, height: 240, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(236,72,153,0.06) 0%, transparent 70%)',
        filter: 'blur(40px)',
        animation: 'drift 18s ease-in-out 4s infinite reverse',
      }}/>
      <div style={{
        position: 'absolute', top: '60%', left: '40%',
        width: 200, height: 200, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)',
        filter: 'blur(35px)',
        animation: 'drift 25s ease-in-out 8s infinite',
      }}/>

      {/* Thin arc lines — NGO community motif */}
      <svg
        style={{
          position: 'absolute', top: 0, right: 0,
          width: '55%', height: '45%',
          opacity: 0.18, overflow: 'visible',
        }}
        viewBox="0 0 600 300"
        fill="none"
      >
        {/* Wave arcs inspired by reference image */}
        <path d="M 600 0 Q 400 80 200 60 Q 80 45 0 100"
          stroke="url(#waveGrad1)" strokeWidth="1.2" fill="none"/>
        <path d="M 600 30 Q 420 110 220 90 Q 90 75 0 140"
          stroke="url(#waveGrad2)" strokeWidth="0.8" fill="none"/>
        <path d="M 600 60 Q 440 140 240 120 Q 100 105 0 180"
          stroke="url(#waveGrad1)" strokeWidth="0.6" fill="none"/>
        <defs>
          <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#a855f7" stopOpacity="0"/>
            <stop offset="40%"  stopColor="#a855f7" stopOpacity="0.9"/>
            <stop offset="75%"  stopColor="#06b6d4" stopOpacity="0.7"/>
            <stop offset="100%" stopColor="#ec4899" stopOpacity="0.4"/>
          </linearGradient>
          <linearGradient id="waveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#6366f1" stopOpacity="0"/>
            <stop offset="50%"  stopColor="#ec4899" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.3"/>
          </linearGradient>
        </defs>
      </svg>

      {/* Bottom-left community silhouette dots */}
      <svg
        style={{
          position: 'absolute', bottom: '5%', left: '1%',
          width: 120, height: 80, opacity: 0.06,
        }}
        viewBox="0 0 120 80" fill="none"
      >
        {/* Abstract people silhouettes */}
        <circle cx="30" cy="20" r="8"  fill="#a855f7"/>
        <path d="M 14 60 Q 30 35 46 60" fill="#a855f7"/>
        <circle cx="60" cy="16" r="8"  fill="#06b6d4"/>
        <path d="M 44 60 Q 60 30 76 60" fill="#06b6d4"/>
        <circle cx="90" cy="20" r="8"  fill="#ec4899"/>
        <path d="M 74 60 Q 90 35 106 60" fill="#ec4899"/>
        {/* Connecting arc */}
        <path d="M 22 50 Q 60 20 98 50"
          stroke="#a855f7" strokeWidth="1" fill="none" opacity="0.5"/>
      </svg>
    </div>
  )
}
