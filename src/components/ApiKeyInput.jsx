import { useState } from 'react'
import { saveApiKey, PROVIDERS } from '../utils/aiClient'

const GET_KEY_URLS = {
  claude: 'https://console.anthropic.com/keys',
  openai: 'https://platform.openai.com/api-keys',
  gemini: 'https://aistudio.google.com/app/apikey',
}

export default function ApiKeyInput({ provider, onKeySet }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [showKey, setShowKey] = useState(false)

  const providerInfo = PROVIDERS[provider]

  function handleSave() {
    const trimmed = value.trim()
    if (!trimmed) {
      setError('Please enter your API key.')
      return
    }
    saveApiKey(provider, trimmed)
    onKeySet(trimmed)
    setValue('')
    setError('')
  }

  return (
    <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-amber-400 text-base">🔑</span>
        <h3 className="text-sm font-semibold text-amber-400">
          {providerInfo.name} API Key Required
        </h3>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type={showKey ? 'text' : 'password'}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError('')
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder={`Paste your ${providerInfo.name} API key...`}
            className="w-full px-3 py-2 pr-10 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 transition-colors"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors text-xs"
            aria-label={showKey ? 'Hide key' : 'Show key'}
          >
            {showKey ? '🙈' : '👁'}
          </button>
        </div>

        <button
          onClick={handleSave}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-400 active:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          Save & Continue
        </button>
      </div>

      {error && <p className="text-xs text-red-400 mt-2">{error}</p>}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-3 pt-3 border-t border-amber-500/10">
        <a
          href={GET_KEY_URLS[provider]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-orange-400 hover:text-orange-300 underline underline-offset-2 transition-colors"
        >
          Get a {providerInfo.name} API key →
        </a>
        <p className="text-xs text-gray-600">
          Saved in your browser only. Never sent to our servers.
        </p>
      </div>
    </div>
  )
}
