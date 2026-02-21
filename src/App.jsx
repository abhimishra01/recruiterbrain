import { useState, useEffect } from 'react'

import LandingHero from './components/LandingHero'
import ToneSelector from './components/ToneSelector'
import ProviderSelector from './components/ProviderSelector'
import ApiKeyInput from './components/ApiKeyInput'
import ResumeUpload from './components/ResumeUpload'
import LoadingRoast from './components/LoadingRoast'
import RoastResults from './components/RoastResults'

import { getApiKey, clearApiKey, callAI } from './utils/aiClient'
import { buildRoastPrompt } from './prompts/roastPrompt'

// Steps: landing → config → loading → results
const STEPS = { LANDING: 'landing', CONFIG: 'config', LOADING: 'loading', RESULTS: 'results' }

export default function App() {
  const [step, setStep] = useState(STEPS.LANDING)

  const [selectedTone, setSelectedTone] = useState('savage')
  const [selectedProvider, setSelectedProvider] = useState('claude')

  const [apiKey, setApiKey] = useState(null)
  const [keySource, setKeySource] = useState(null)

  const [resumeText, setResumeText] = useState('')
  const [roastData, setRoastData] = useState(null)
  const [error, setError] = useState('')

  // Resolve key whenever provider changes
  useEffect(() => {
    const { key, source } = getApiKey(selectedProvider)
    setApiKey(key)
    setKeySource(source)
  }, [selectedProvider])

  function handleProviderChange(provider) {
    setSelectedProvider(provider)
    setError('')
  }

  function handleKeySet(key) {
    setApiKey(key || null)
    setKeySource(key ? 'localStorage' : null)
  }

  function handleChangeKey() {
    clearApiKey(selectedProvider)
    setApiKey(null)
    setKeySource(null)
  }

  async function handleRoast() {
    if (!resumeText.trim()) {
      setError('Please upload or paste your resume before roasting.')
      return
    }
    if (!apiKey) {
      setError('Please enter your API key to continue.')
      return
    }

    setError('')
    setStep(STEPS.LOADING)

    try {
      const prompt = buildRoastPrompt(resumeText, selectedTone)
      const data = await callAI({ provider: selectedProvider, apiKey, prompt })

      // Validate the shape we need
      if (
        typeof data.overallScore !== 'number' ||
        !data.sections ||
        !data.overallRoast
      ) {
        throw new Error(
          'The AI returned an unexpected response format. Please try again.',
        )
      }

      setRoastData(data)
      setStep(STEPS.RESULTS)
    } catch (err) {
      setError(err.message)
      setStep(STEPS.CONFIG)
    }
  }

  function handleRoastAgain() {
    setRoastData(null)
    setResumeText('')
    setError('')
    setStep(STEPS.CONFIG)
  }

  // ── Landing ──
  if (step === STEPS.LANDING) {
    return <LandingHero onStart={() => setStep(STEPS.CONFIG)} />
  }

  // ── Results ──
  if (step === STEPS.RESULTS && roastData) {
    return (
      <RoastResults
        data={roastData}
        tone={selectedTone}
        provider={selectedProvider}
        onRoastAgain={handleRoastAgain}
      />
    )
  }

  // ── Config (+ loading overlay) ──
  const needsKey = !apiKey

  return (
    <div className="min-h-screen bg-gray-950 pb-12">
      {/* Loading overlay rendered on top of config */}
      {step === STEPS.LOADING && <LoadingRoast tone={selectedTone} />}

      <div className="max-w-2xl mx-auto px-4 pt-10 space-y-7">

        {/* Page header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep(STEPS.LANDING)}
            className="text-sm text-gray-600 hover:text-gray-400 transition-colors flex items-center gap-1"
          >
            ← Home
          </button>
          <h1 className="text-xl font-black text-white">
            🔥 Configure Your Roast
          </h1>
          <div className="w-16" /> {/* spacer for centering */}
        </div>

        {/* 1. Provider */}
        <ProviderSelector
          selected={selectedProvider}
          onSelect={handleProviderChange}
        />

        {/* 2. Tone */}
        <ToneSelector selected={selectedTone} onSelect={setSelectedTone} />

        {/* 3. API Key */}
        {needsKey ? (
          <ApiKeyInput provider={selectedProvider} onKeySet={handleKeySet} />
        ) : (
          <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-green-500/5 border border-green-500/20">
            <div className="flex items-center gap-2.5">
              <span className="text-green-400 text-base">✓</span>
              <span className="text-sm text-green-400">
                {keySource === 'env' ? (
                  <>
                    API key loaded from{' '}
                    <span className="font-bold">environment</span>
                  </>
                ) : (
                  'API key saved'
                )}
              </span>
              {keySource === 'env' && (
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-green-500/20 text-green-400 border border-green-500/30">
                  DEV MODE
                </span>
              )}
            </div>
            {keySource !== 'env' && (
              <button
                onClick={handleChangeKey}
                className="text-xs text-gray-500 hover:text-gray-300 underline underline-offset-2 transition-colors"
              >
                Change Key
              </button>
            )}
          </div>
        )}

        {/* 4. Resume upload */}
        <ResumeUpload onTextExtracted={setResumeText} />

        {/* Error banner */}
        {error && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
            <span className="text-red-400 text-base flex-shrink-0">⚠</span>
            <p className="text-red-400 text-sm leading-snug">{error}</p>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={handleRoast}
          disabled={!resumeText || !apiKey || step === STEPS.LOADING}
          className={`w-full py-4 font-bold text-lg rounded-xl transition-all duration-200 ${
            resumeText && apiKey && step !== STEPS.LOADING
              ? 'bg-orange-500 hover:bg-orange-400 active:bg-orange-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-[1.01] active:scale-[0.99]'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          }`}
        >
          {step === STEPS.LOADING ? 'Roasting...' : 'Get Roasted 🔥'}
        </button>

        {/* Checklist hint when not ready */}
        {(!resumeText || !apiKey) && (
          <ul className="space-y-1">
            <li className={`text-xs flex items-center gap-2 ${apiKey ? 'text-green-500' : 'text-gray-600'}`}>
              <span>{apiKey ? '✓' : '○'}</span> API key entered
            </li>
            <li className={`text-xs flex items-center gap-2 ${resumeText ? 'text-green-500' : 'text-gray-600'}`}>
              <span>{resumeText ? '✓' : '○'}</span> Resume uploaded or pasted
            </li>
          </ul>
        )}

        <p className="text-center text-xs text-gray-700 pb-2">
          Your key is stored locally in this browser. Your resume is sent
          directly to the AI provider. Nothing passes through our servers.
        </p>
      </div>
    </div>
  )
}
