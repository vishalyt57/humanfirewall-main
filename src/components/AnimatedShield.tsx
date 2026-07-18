interface AnimatedShieldProps {
  size?: number;
  className?: string;
}

// SVG shield with pulsing rings, scan line, and rotating arc.
export default function AnimatedShield({ size = 220, className }: AnimatedShieldProps) {
  return (
    <div
      className={`relative ${className ?? ''}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {/* Outer rotating ring */}
      <svg
        viewBox="0 0 220 220"
        className="absolute inset-0 animate-spin-slow"
        style={{ filter: 'drop-shadow(0 0 20px rgba(34,211,238,0.45))' }}
      >
        <defs>
          <linearGradient id="shield-arc" x1="0" y1="0" x2="220" y2="220">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <circle
          cx="110"
          cy="110"
          r="100"
          fill="none"
          stroke="url(#shield-arc)"
          strokeWidth="1.5"
          strokeDasharray="60 560"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle
          cx="110"
          cy="110"
          r="100"
          fill="none"
          stroke="rgba(34,211,238,0.12)"
          strokeWidth="1"
        />
      </svg>

      {/* Counter-rotating dashed ring */}
      <svg viewBox="0 0 220 220" className="absolute inset-0" style={{ animation: 'spin 12s linear infinite reverse' }}>
        <circle
          cx="110"
          cy="110"
          r="86"
          fill="none"
          stroke="rgba(59,130,246,0.25)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
      </svg>

      {/* Pulsing halo */}
      <div className="absolute inset-0 rounded-full bg-accent-cyan/10 blur-2xl animate-pulse-slow" />

      {/* Shield body */}
      <svg viewBox="0 0 220 220" className="absolute inset-0 animate-float">
        <defs>
          <linearGradient id="shield-body" x1="0" y1="0" x2="220" y2="220">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="shield-stroke" x1="0" y1="0" x2="220" y2="220">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <path
          d="M110 30 175 55 V110 C175 150 145 175 110 190 C75 175 45 150 45 110 V55 L110 30Z"
          fill="url(#shield-body)"
          stroke="url(#shield-stroke)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M85 110l17 17 33-33"
          fill="none"
          stroke="url(#shield-stroke)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 0 8px rgba(34,211,238,0.7))' }}
        />
      </svg>

      {/* Scan line */}
      <div className="absolute inset-0 overflow-hidden rounded-full">
        <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-cyan to-transparent animate-scan" />
      </div>
    </div>
  );
}
