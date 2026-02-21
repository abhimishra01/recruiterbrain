import { useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import ScoreRing from './ScoreRing'
import { TONES } from '../prompts/roastPrompt'
import { PROVIDERS } from '../utils/aiClient'

export default function ShareCard({ data, tone, provider }) {
  const cardRef = useRef(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [captureError, setCaptureError] = useState('')

  const toneInfo = TONES[tone]
  const providerInfo = PROVIDERS[provider]

  const hiringColor =
    data.hiringProbability === "You're hired!"
      ? 'text-emerald-400'
      : data.hiringProbability === 'High'
        ? 'text-green-400'
        : data.hiringProbability === 'Medium'
          ? 'text-amber-400'
          : 'text-red-400'

  async function handleScreenshot() {
    if (!cardRef.current || isCapturing) return
    setIsCapturing(true)
    setCaptureError('')

    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0f172a',
        scale: 2,
        useCORS: true,
        logging: false,
      })

      const link = document.createElement('a')
      link.download = `resumeroast-${data.overallScore}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      setCaptureError('Screenshot failed. Try right-clicking the card and saving as image.')
    } finally {
      setIsCapturing(false)
    }
  }

  return (
    <div className="space-y-3">
      {/* ── Shareable card ── */}
      <div
        ref={cardRef}
        className="rounded-2xl border border-gray-700 bg-slate-900 p-6 text-center"
        style={{ fontFamily: 'system-ui, sans-serif' }}
      >
        {/* Branding */}
        <div className="flex items-center justify-center gap-2 mb-5">
          <span className="text-2xl">🔥</span>
          <span className="text-xl font-black text-white tracking-tight">
            ResumeRoast
          </span>
        </div>

        {/* Score ring */}
        <div className="flex justify-center mb-4">
          <ScoreRing score={data.overallScore} size={100} strokeWidth={8} />
        </div>

        {/* Quote */}
        <blockquote className="text-gray-300 text-sm italic leading-relaxed max-w-xs mx-auto mb-5">
          "{data.oneLineSummary}"
        </blockquote>

        {/* Stats row */}
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          <span className="text-xs px-2.5 py-1 rounded-full bg-gray-800 border border-gray-700 text-gray-400">
            ATS {data.atsScore}/100
          </span>
          <span className={`text-xs px-2.5 py-1 rounded-full bg-gray-800 border border-gray-700 ${hiringColor}`}>
            {data.hiringProbability}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400">
            {toneInfo?.emoji} {toneInfo?.label}
          </span>
        </div>

        {/* Provider */}
        <p className="text-[11px] text-gray-600 mb-3">
          via {providerInfo?.name} · {providerInfo?.model}
        </p>

        {/* Watermark */}
        <p className="text-[11px] text-gray-700 font-medium">
          resumeroast · github.com/abhimishra01
        </p>
      </div>

      {/* Screenshot button */}
      <button
        onClick={handleScreenshot}
        disabled={isCapturing}
        className="w-full py-3 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-700 hover:border-gray-600 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
      >
        <span>{isCapturing ? '⏳' : '📸'}</span>
        {isCapturing ? 'Capturing...' : 'Screenshot to Share'}
      </button>

      {captureError && (
        <p className="text-xs text-red-400 text-center">{captureError}</p>
      )}
    </div>
  )
}
