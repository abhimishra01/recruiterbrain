// ---------------------------------------------------------------------------
// Provider registry
// ---------------------------------------------------------------------------

export const PROVIDERS = {
  claude: {
    id: 'claude',
    name: 'Claude',
    model: 'claude-haiku-4-5-20251001',
    cost: '~$0.003 / roast',
    icon: '🧠',
    description: 'Anthropic',
  },
  openai: {
    id: 'openai',
    name: 'OpenAI',
    model: 'gpt-4o-mini',
    cost: '~$0.001 / roast',
    icon: '⚡',
    description: 'OpenAI',
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    model: 'gemini-1.5-flash',
    cost: 'Free tier available',
    icon: '✨',
    description: 'Google',
  },
}

// ---------------------------------------------------------------------------
// Key resolution — env → localStorage → null
// ---------------------------------------------------------------------------

const ENV_KEYS = {
  claude: import.meta.env.VITE_ANTHROPIC_API_KEY,
  openai: import.meta.env.VITE_OPENAI_API_KEY,
  gemini: import.meta.env.VITE_GEMINI_API_KEY,
}

const LS_KEYS = {
  claude: 'rr_anthropic_key',
  openai: 'rr_openai_key',
  gemini: 'rr_gemini_key',
}

/**
 * Returns { key, source } where source is 'env' | 'localStorage' | null
 */
export function getApiKey(provider) {
  if (ENV_KEYS[provider]) {
    return { key: ENV_KEYS[provider], source: 'env' }
  }
  const lsKey = localStorage.getItem(LS_KEYS[provider])
  if (lsKey) {
    return { key: lsKey, source: 'localStorage' }
  }
  return { key: null, source: null }
}

export function saveApiKey(provider, key) {
  localStorage.setItem(LS_KEYS[provider], key.trim())
}

export function clearApiKey(provider) {
  localStorage.removeItem(LS_KEYS[provider])
}

// ---------------------------------------------------------------------------
// JSON parsing — strips markdown fences if model disobeys the prompt
// ---------------------------------------------------------------------------

function parseAIResponse(text) {
  let cleaned = text.trim()

  // Strip ```json ... ``` or ``` ... ``` fences
  cleaned = cleaned.replace(/^```json\s*/im, '')
  cleaned = cleaned.replace(/^```\s*/im, '')
  cleaned = cleaned.replace(/\s*```\s*$/m, '')
  cleaned = cleaned.trim()

  // Find the outermost JSON object in case there is any leading text
  const firstBrace = cleaned.indexOf('{')
  const lastBrace = cleaned.lastIndexOf('}')
  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1)
  }

  return JSON.parse(cleaned)
}

// ---------------------------------------------------------------------------
// Provider-specific callers
// ---------------------------------------------------------------------------

async function callClaude(apiKey, prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(
      err.error?.message ||
        `Claude API error ${res.status}: ${res.statusText}. Check that your API key is valid.`,
    )
  }

  const data = await res.json()
  return parseAIResponse(data.content[0].text)
}

async function callOpenAI(apiKey, prompt) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(
      err.error?.message ||
        `OpenAI API error ${res.status}: ${res.statusText}. Check that your API key is valid.`,
    )
  }

  const data = await res.json()
  return parseAIResponse(data.choices[0].message.content)
}

async function callGemini(apiKey, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(
      err.error?.message ||
        `Gemini API error ${res.status}: ${res.statusText}. Check that your API key is valid.`,
    )
  }

  const data = await res.json()
  return parseAIResponse(data.candidates[0].content.parts[0].text)
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

export async function callAI({ provider, apiKey, prompt }) {
  try {
    switch (provider) {
      case 'claude':
        return await callClaude(apiKey, prompt)
      case 'openai':
        return await callOpenAI(apiKey, prompt)
      case 'gemini':
        return await callGemini(apiKey, prompt)
      default:
        throw new Error(`Unknown AI provider: "${provider}"`)
    }
  } catch (err) {
    // Re-throw API errors as-is (already have good messages)
    if (
      err.message.includes('API error') ||
      err.message.includes('Unknown AI provider')
    ) {
      throw err
    }
    // JSON parse failures
    if (err instanceof SyntaxError) {
      throw new Error(
        'The AI returned a response that could not be parsed. Please try again — this is usually a one-time glitch.',
      )
    }
    // Network errors
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error(
        'Network error: could not reach the AI provider. Check your internet connection and try again.',
      )
    }
    throw new Error(`AI call failed: ${err.message}`)
  }
}
