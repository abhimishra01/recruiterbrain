import { useState } from 'react'

const SECTION_LABELS = {
  contactAndFormatting: 'Contact & Formatting',
  summary: 'Professional Summary',
  workExperience: 'Work Experience',
  skills: 'Skills',
  education: 'Education',
}

function ScoreBadge({ score }) {
  const style =
    score >= 71
      ? 'bg-green-500/15 text-green-400 border-green-500/30'
      : score >= 41
        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
        : 'bg-red-500/15 text-red-400 border-red-500/30'

  return (
    <span
      className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-full border flex-shrink-0 ${style}`}
    >
      {score}/100
    </span>
  )
}

export default function SectionCard({ sectionKey, data }) {
  const [isOpen, setIsOpen] = useState(false)

  const label = SECTION_LABELS[sectionKey] || sectionKey

  return (
    <div
      className={`border rounded-xl overflow-hidden transition-colors duration-200 ${
        isOpen ? 'border-gray-600 bg-gray-800/30' : 'border-gray-700 bg-gray-800/15'
      }`}
    >
      {/* Header — always visible */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-800/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-500"
        aria-expanded={isOpen}
      >
        <ScoreBadge score={data.score} />

        <div className="min-w-0 flex-1">
          <div className="font-semibold text-white text-sm">{label}</div>
          <div className="text-xs text-gray-500 mt-0.5 truncate leading-snug">
            {data.roast}
          </div>
        </div>

        <span className="text-gray-500 flex-shrink-0 text-xs ml-2">
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {/* Expanded body */}
      {isOpen && (
        <div className="px-4 pb-5 pt-1 border-t border-gray-700/40 space-y-4">
          {/* Full roast */}
          <blockquote className="text-gray-300 text-sm italic border-l-2 border-orange-500/50 pl-3 leading-relaxed">
            "{data.roast}"
          </blockquote>

          {/* Issues */}
          {data.issues && data.issues.length > 0 && (
            <div>
              <h4 className="text-[11px] font-bold text-red-400 uppercase tracking-widest mb-2">
                Issues Found
              </h4>
              <ul className="space-y-1.5">
                {data.issues.map((issue, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-gray-400 leading-snug"
                  >
                    <span className="text-red-400 flex-shrink-0 mt-0.5 text-xs">
                      ✗
                    </span>
                    {issue}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Rewrite */}
          {data.rewrite && (
            <div className="rounded-xl bg-green-500/5 border border-green-500/20 p-4">
              <h4 className="text-[11px] font-bold text-green-400 uppercase tracking-widest mb-2">
                ✓ Suggested Rewrite
              </h4>
              <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                {data.rewrite}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
