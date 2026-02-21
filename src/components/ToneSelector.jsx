import { TONES } from '../prompts/roastPrompt'

export default function ToneSelector({ selected, onSelect }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
        Roast Tone
      </h3>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Object.values(TONES).map((tone) => {
          const isSelected = selected === tone.id
          return (
            <button
              key={tone.id}
              onClick={() => onSelect(tone.id)}
              className={`p-4 rounded-xl border text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                isSelected
                  ? 'border-orange-500 bg-orange-500/10 shadow-md shadow-orange-500/10'
                  : 'border-gray-700 bg-gray-800/40 hover:border-gray-600 hover:bg-gray-800/70'
              }`}
              aria-pressed={isSelected}
            >
              <div className="text-2xl mb-2 select-none">{tone.emoji}</div>
              <div
                className={`font-semibold text-sm mb-1 ${
                  isSelected ? 'text-orange-400' : 'text-white'
                }`}
              >
                {tone.label}
              </div>
              <div className="text-xs text-gray-500 leading-snug">
                {tone.description}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
