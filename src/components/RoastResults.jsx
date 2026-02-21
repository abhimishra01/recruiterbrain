import ScoreRing from './ScoreRing'
import SectionCard from './SectionCard'
import ShareCard from './ShareCard'
import { TONES } from '../prompts/roastPrompt'

const SECTION_ORDER = [
  'contactAndFormatting',
  'summary',
  'workExperience',
  'skills',
  'education',
]

function HiringBadge({ value }) {
  const styles = {
    Low: 'bg-red-500/15 text-red-400 border-red-500/30',
    Medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    High: 'bg-green-500/15 text-green-400 border-green-500/30',
    "You're hired!": 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  }
  const style = styles[value] || 'bg-gray-700 text-gray-400 border-gray-600'
  return (
    <span className={`px-3 py-1 rounded-full border text-sm font-semibold ${style}`}>
      Hiring: {value}
    </span>
  )
}

export default function RoastResults({ data, tone, provider, onRoastAgain }) {
  const toneInfo = TONES[tone]

  return (
    <div className="min-h-screen bg-gray-950 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* ── Header ── */}
        <div className="text-center pt-4">
          <div className="text-5xl mb-3 select-none">🔥</div>
          <h2 className="text-3xl font-black text-white mb-1">
            Your Roast is Ready
          </h2>
          {toneInfo && (
            <p className="text-gray-500 text-sm">
              {toneInfo.emoji} {toneInfo.label} mode
            </p>
          )}
        </div>

        {/* ── Overall score card ── */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
          <div className="flex justify-center mb-5">
            <ScoreRing score={data.overallScore} size={150} strokeWidth={12} />
          </div>

          {/* Pull quote */}
          <blockquote className="border-l-4 border-orange-500 pl-4 mb-5">
            <p className="text-gray-200 text-base sm:text-lg italic leading-relaxed font-medium">
              "{data.overallRoast}"
            </p>
          </blockquote>

          {/* ATS + Hiring badges */}
          <div className="flex flex-wrap gap-3">
            <span className="px-3 py-1 rounded-full border border-gray-700 bg-gray-800 text-sm text-gray-300">
              ATS Score:{' '}
              <span className="font-bold text-white">{data.atsScore}/100</span>
            </span>
            <HiringBadge value={data.hiringProbability} />
          </div>
        </div>

        {/* ── Top Wins ── */}
        {data.topWins && data.topWins.length > 0 && (
          <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-5">
            <h3 className="font-semibold text-green-400 flex items-center gap-2 mb-3">
              <span>✅</span> What You Got Right
            </h3>
            <ul className="space-y-2">
              {data.topWins.map((win, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-gray-300 leading-snug"
                >
                  <span className="text-green-400 flex-shrink-0 mt-0.5">★</span>
                  {win}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Section breakdown ── */}
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
            Section-by-Section Breakdown
          </h3>
          <div className="space-y-2.5">
            {SECTION_ORDER.map((key) =>
              data.sections?.[key] ? (
                <SectionCard
                  key={key}
                  sectionKey={key}
                  data={data.sections[key]}
                />
              ) : null,
            )}
          </div>
        </div>

        {/* ── Quick Fixes ── */}
        {data.quickFixes && data.quickFixes.length > 0 && (
          <div className="bg-orange-500/5 border border-orange-500/20 rounded-2xl p-5">
            <h3 className="font-semibold text-orange-400 flex items-center gap-2 mb-3">
              <span>⚡</span> Top 3 Quick Fixes
            </h3>
            <ol className="space-y-2.5">
              {data.quickFixes.map((fix, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm text-gray-300 leading-snug"
                >
                  <span className="text-orange-500 font-black flex-shrink-0 w-5 text-center">
                    {i + 1}.
                  </span>
                  {fix}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* ── Share card ── */}
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
            Share Your Score
          </h3>
          <ShareCard data={data} tone={tone} provider={provider} />
        </div>

        {/* ── Roast Again ── */}
        <div className="text-center pb-10">
          <button
            onClick={onRoastAgain}
            className="px-8 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-600 text-white font-semibold rounded-xl transition-colors"
          >
            🔄 Roast a Different Resume
          </button>
        </div>
      </div>
    </div>
  )
}
