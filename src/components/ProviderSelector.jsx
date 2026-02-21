import { PROVIDERS, getApiKey } from '../utils/aiClient'

export default function ProviderSelector({ selected, onSelect }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
        AI Provider
      </h3>

      <div className="grid grid-cols-3 gap-3">
        {Object.values(PROVIDERS).map((provider) => {
          const { source } = getApiKey(provider.id)
          const isDevMode = source === 'env'
          const isSelected = selected === provider.id

          return (
            <button
              key={provider.id}
              onClick={() => onSelect(provider.id)}
              className={`relative p-4 rounded-xl border text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                isSelected
                  ? 'border-orange-500 bg-orange-500/10 shadow-md shadow-orange-500/10'
                  : 'border-gray-700 bg-gray-800/40 hover:border-gray-600 hover:bg-gray-800/70'
              }`}
              aria-pressed={isSelected}
            >
              {isDevMode && (
                <span className="absolute top-2 right-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-green-500/20 text-green-400 border border-green-500/30 leading-none">
                  DEV
                </span>
              )}

              <div className="text-xl mb-2 select-none">{provider.icon}</div>

              <div
                className={`font-bold text-sm ${
                  isSelected ? 'text-orange-400' : 'text-white'
                }`}
              >
                {provider.name}
              </div>

              <div className="text-[11px] text-gray-500 mt-0.5 truncate">
                {provider.model}
              </div>

              <div className="text-[11px] text-orange-400/70 mt-1.5 font-medium">
                {provider.cost}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
