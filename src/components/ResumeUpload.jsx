import { useState, useRef, useCallback } from 'react'
import * as pdfjsLib from 'pdfjs-dist'

// Use unpkg CDN for the PDF.js worker — works in all Vite configs
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

export default function ResumeUpload({ onTextExtracted }) {
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState('')
  const [charCount, setCharCount] = useState(0)
  const [error, setError] = useState('')
  const [isExtracting, setIsExtracting] = useState(false)
  const [showTextFallback, setShowTextFallback] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [pasteSubmitted, setPasteSubmitted] = useState(false)

  const fileInputRef = useRef(null)

  const extractPDF = useCallback(async (file) => {
    if (!file || file.type !== 'application/pdf') {
      setError('Please provide a PDF file.')
      return
    }

    setIsExtracting(true)
    setError('')
    setFileName('')
    setCharCount(0)
    onTextExtracted('')

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

      let fullText = ''
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        const pageText = content.items
          .map((item) => ('str' in item ? item.str : ''))
          .join(' ')
        fullText += pageText + '\n'
      }

      const trimmed = fullText.trim()
      if (!trimmed) {
        throw new Error(
          'No readable text found in this PDF. It may be image-based or scanned. Please paste your resume text below instead.',
        )
      }

      const sizeKB = (file.size / 1024).toFixed(1)
      setFileName(`${file.name} (${sizeKB} KB)`)
      setCharCount(trimmed.length)
      onTextExtracted(trimmed)
      setShowTextFallback(false)
    } catch (err) {
      setError(err.message || 'Failed to extract text from PDF.')
      onTextExtracted('')
    } finally {
      setIsExtracting(false)
    }
  }, [onTextExtracted])

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      extractPDF(file)
    },
    [extractPDF],
  )

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) extractPDF(file)
  }

  const handlePasteSubmit = () => {
    const trimmed = pasteText.trim()
    if (!trimmed) {
      setError('Please paste your resume text.')
      return
    }
    setFileName('Pasted text')
    setCharCount(trimmed.length)
    onTextExtracted(trimmed)
    setPasteSubmitted(true)
    setError('')
  }

  const hasFile = !!fileName

  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
        Your Resume
      </h3>

      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isExtracting && fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) =>
          (e.key === 'Enter' || e.key === ' ') &&
          !isExtracting &&
          fileInputRef.current?.click()
        }
        className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 select-none ${
          isDragging
            ? 'border-orange-500 bg-orange-500/10 scale-[1.01]'
            : hasFile
              ? 'border-green-500/50 bg-green-500/5 hover:bg-green-500/8'
              : 'border-gray-700 hover:border-gray-600 hover:bg-gray-800/40'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload resume PDF"
        />

        {isExtracting ? (
          <div className="text-gray-400">
            <div className="text-3xl mb-3 animate-spin inline-block">⏳</div>
            <p className="font-medium text-white">Extracting text...</p>
            <p className="text-sm text-gray-500 mt-1">Reading your PDF</p>
          </div>
        ) : hasFile ? (
          <div>
            <div className="text-3xl mb-3">📄</div>
            <p className="font-semibold text-white truncate max-w-xs mx-auto">
              {fileName}
            </p>
            <p className="text-sm text-green-400 mt-1">
              {charCount.toLocaleString()} characters extracted
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Click or drag to replace
            </p>
          </div>
        ) : (
          <div className="text-gray-400">
            <div className="text-4xl mb-3">📎</div>
            <p className="font-semibold text-white">
              Drop your resume PDF here
            </p>
            <p className="text-sm text-gray-500 mt-1">
              or click to browse files
            </p>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 mt-2 leading-relaxed">{error}</p>
      )}

      {/* Text fallback */}
      <div className="mt-3">
        <button
          onClick={() => {
            setShowTextFallback((v) => !v)
            setError('')
          }}
          className="text-xs text-gray-500 hover:text-gray-300 underline underline-offset-2 transition-colors"
        >
          {showTextFallback ? '▲ Hide text input' : '▼ Or paste your resume text instead'}
        </button>

        {showTextFallback && (
          <div className="mt-3">
            <textarea
              value={pasteText}
              onChange={(e) => {
                setPasteText(e.target.value)
                setPasteSubmitted(false)
                if (e.target.value.trim()) setError('')
              }}
              rows={9}
              placeholder="Paste your full resume text here — name, experience, skills, education, everything..."
              className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 transition-colors resize-none leading-relaxed"
              spellCheck={false}
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-600">
                {pasteText.length.toLocaleString()} characters
                {pasteSubmitted && (
                  <span className="text-green-400 ml-2">✓ Loaded</span>
                )}
              </span>
              <button
                onClick={handlePasteSubmit}
                className="px-4 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Use This Text
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
