import { useEffect, useState } from 'react'
import { TONES } from '../prompts/roastPrompt'

const MESSAGES = [
  'Judging your life choices...',
  'Counting buzzwords...',
  'Calculating cringe level...',
  'Consulting the hiring gods...',
  'Analysing your career trajectory...',
  'Detecting generic objectives...',
  'Measuring synergy levels...',
  'Evaluating your LinkedIn stalking potential...',
  'Cross-referencing with rejection pile...',
  "Scanning for 'team player' overuse...",
  'Tallying passive voice violations...',
  'Assessing buzzword-to-substance ratio...',
  'Quantifying impact of your impacts...',
  'Calculating probability of getting past ATS...',
  'Estimating recruiter scroll depth...',
]

export default function LoadingRoast({ tone }) {
  const [msgIndex, setMsgIndex] = useState(0)
  const [fadeIn, setFadeIn] = useState(true)
  const toneInfo = TONES[tone]

  useEffect(() => {
    const interval = setInterval(() => {
      setFadeIn(false)
      setTimeout(() => {
        setMsgIndex((i) => (i + 1) % MESSAGES.length)
        setFadeIn(true)
      }, 200)
    }, 2200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="fixed inset-0 bg-gray-950/97 backdrop-blur-sm flex flex-col items-center justify-center z-50 px-4">
      {/* Fire */}
      <div className="text-7xl sm:text-8xl mb-6 select-none" style={{ animation: 'bounce 1.6s infinite' }}>
        🔥
      </div>

      {/* Heading */}
      <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 text-center">
        Roasting in progress...
      </h2>

      {/* Active tone badge */}
      {toneInfo && (
        <div className="flex items-center gap-2 mb-8">
          <span className="text-lg select-none">{toneInfo.emoji}</span>
          <span className="text-sm text-orange-400 font-semibold">
            {toneInfo.label} mode
          </span>
        </div>
      )}

      {/* Rotating messages */}
      <div className="h-7 flex items-center justify-center overflow-hidden">
        <p
          className="text-gray-400 text-sm text-center"
          style={{
            opacity: fadeIn ? 1 : 0,
            transform: fadeIn ? 'translateY(0)' : 'translateY(4px)',
            transition: 'opacity 0.2s ease, transform 0.2s ease',
          }}
        >
          {MESSAGES[msgIndex]}
        </p>
      </div>

      {/* Bouncing dots */}
      <div className="flex gap-2 mt-8">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-orange-500"
            style={{
              animation: 'bounce 1.2s infinite',
              animationDelay: `${i * 0.18}s`,
            }}
          />
        ))}
      </div>

      {/* Footer note */}
      <p className="absolute bottom-6 text-xs text-gray-700">
        Sending your resume directly to {toneInfo?.name ?? 'the AI'}...
      </p>
    </div>
  )
}
