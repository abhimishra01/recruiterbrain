export default function LandingHero({ onStart }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 relative overflow-hidden px-4">
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-orange-500/8 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-red-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/6 rounded-full blur-3xl" />
      </div>

      <div className="relative text-center max-w-3xl mx-auto w-full">
        {/* Fire icon */}
        <div className="text-7xl sm:text-8xl mb-6 animate-bounce select-none">🔥</div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-4 tracking-tight leading-none">
          Roast My Resume
          <span className="text-orange-500">.</span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl sm:text-2xl text-gray-400 mb-8 font-medium">
          Drop your resume.{' '}
          <span className="text-orange-400 font-semibold">Get roasted.</span>{' '}
          Get hired.
        </p>

        {/* Feature chips */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {[
            '🤖 3 AI providers',
            '📊 Section-by-section scores',
            '✍️ Instant rewrites',
            '📸 Shareable score card',
            '🔒 Client-side only',
          ].map((tag) => (
            <span
              key={tag}
              className="px-3 py-1.5 rounded-full bg-gray-800/80 border border-gray-700 text-gray-400 text-sm"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={onStart}
          className="px-10 py-4 bg-orange-500 hover:bg-orange-400 active:bg-orange-600 text-white font-bold text-lg rounded-xl transition-all duration-200 shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-105 active:scale-95"
        >
          Roast My Resume 🔥
        </button>

        {/* Trust note */}
        <p className="mt-5 text-xs text-gray-600 max-w-sm mx-auto">
          Your API key stays in your browser. Your resume goes straight to the
          AI provider. Nothing touches our servers — because we don't have any.
        </p>

        {/* Tone teasers */}
        <div className="mt-12 flex flex-wrap justify-center gap-3 text-sm text-gray-600">
          <span>Choose your tone:</span>
          {['🔥 Savage', '👨‍🍳 Gordon Ramsay', '🤝 Friendly Coach', '💼 Silicon Valley'].map(
            (t) => (
              <span key={t} className="text-gray-500">
                {t}
              </span>
            ),
          )}
        </div>
      </div>

      {/* Built by */}
      <div className="absolute bottom-4 left-0 right-0 text-center">
        <a
          href="https://github.com/abhimishra01"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-gray-700 hover:text-gray-500 transition-colors"
        >
          Built by Abhishek Mishra · github.com/abhimishra01
        </a>
      </div>
    </div>
  )
}
