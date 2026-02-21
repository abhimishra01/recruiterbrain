import { useEffect, useState } from 'react'

/**
 * Animated SVG circular progress ring.
 * Color: green ≥71, amber 41-70, red ≤40
 */
export default function ScoreRing({ score, size = 120, strokeWidth = 10 }) {
  const [displayed, setDisplayed] = useState(0)

  useEffect(() => {
    // Small delay lets the element mount before animating
    const t = setTimeout(() => setDisplayed(score), 120)
    return () => clearTimeout(t)
  }, [score])

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (displayed / 100) * circumference

  const color =
    score >= 71 ? '#22c55e' : score >= 41 ? '#f59e0b' : '#ef4444'

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-label={`Score ${score} out of 100`}
        role="img"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1f2937"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 1.1s cubic-bezier(0.4,0,0.2,1), stroke 0.4s ease',
          }}
        />
      </svg>

      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-black text-white leading-none"
          style={{ fontSize: size * 0.24 }}
        >
          {score}
        </span>
        <span
          className="text-gray-400 leading-none"
          style={{ fontSize: size * 0.11 }}
        >
          /100
        </span>
      </div>
    </div>
  )
}
