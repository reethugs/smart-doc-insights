import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import axios from 'axios'

function UploadPage() {
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [insights, setInsights] = useState(null)
  const [stage, setStage] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [fullText, setFullText] = useState('')

  const acceptedTypes = {
    'application/pdf': ['.pdf'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    'text/plain': ['.txt'],
  }

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('')
    setInsights(null)
    setChatMessages([])
    setFullText('')
    if (rejectedFiles.length > 0) {
      setError('❌ Only PDF, DOCX, or TXT files are allowed!')
      return
    }
    const selectedFile = acceptedFiles[0]
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('❌ File size must be under 5MB!')
      return
    }
    setFile(selectedFile)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes,
    maxFiles: 1,
  })

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const removeFile = () => {
    setFile(null)
    setError('')
    setInsights(null)
    setStage('')
    setChatMessages([])
    setFullText('')
  }

  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    setInsights(null)

    try {
      setStage('📄 Extracting text from document...')
      const formData = new FormData()
      formData.append('document', file)
      const uploadResponse = await axios.post(
        'http://localhost:5000/api/upload',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      )

      setStage('🤖 AI is analysing your document...')
      const analyseResponse = await axios.post(
        'http://localhost:5000/api/analyse',
        {
          text: uploadResponse.data.fullText,
          fileName: file.name
        }
      )

      setInsights(analyseResponse.data.insights)
      setFullText(uploadResponse.data.fullText)
      setStage('')

    } catch (err) {
      setError('❌ Failed to process file. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleChat = async () => {
    if (!question.trim() || chatLoading) return

    const userMessage = { role: 'user', content: question }
    setChatMessages(prev => [...prev, userMessage])
    setQuestion('')
    setChatLoading(true)

    try {
      const response = await axios.post('http://localhost:5000/api/chat', {
        question,
        documentText: fullText,
        fileName: file.name
      })

      const aiMessage = { role: 'ai', content: response.data.answer }
      setChatMessages(prev => [...prev, aiMessage])

    } catch (err) {
      const errorMessage = { role: 'ai', content: '❌ Sorry, I could not answer that. Please try again.' }
      setChatMessages(prev => [...prev, errorMessage])
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 mb-3">
          📄 Smart Doc Insights
        </h1>
        <p className="text-gray-500 text-lg">
          Upload a document and get AI-powered insights instantly
        </p>
      </div>

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200
          ${isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50'
          }`}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <div>
            <p className="text-5xl mb-4">📂</p>
            <p className="text-blue-500 text-xl font-medium">Drop it here!</p>
          </div>
        ) : (
          <div>
            <p className="text-5xl mb-4">📁</p>
            <p className="text-gray-600 text-xl font-medium mb-2">
              Drag & drop your file here
            </p>
            <p className="text-gray-400 mb-4">or</p>
            <span className="bg-blue-500 text-white px-6 py-2 rounded-full text-sm font-medium">
              Browse File
            </span>
            <p className="text-gray-400 text-sm mt-4">
              Supports PDF, DOCX, TXT — Max 5MB
            </p>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* File Preview */}
      {file && (
        <div className="mt-6 p-5 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-3xl">
                {file.name.endsWith('.pdf') ? '📕' :
                 file.name.endsWith('.docx') ? '📘' : '📄'}
              </span>
              <div>
                <p className="font-medium text-gray-800">{file.name}</p>
                <p className="text-sm text-gray-400">{formatSize(file.size)}</p>
              </div>
            </div>
            <button
              onClick={removeFile}
              className="text-gray-400 hover:text-red-500 text-xl font-bold transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

     {/* Analyse Button */}
      {file && (
        <button
          onClick={handleUpload}
          disabled={loading}
          className={`mt-6 w-full font-semibold py-4 rounded-2xl transition-all duration-200 text-lg shadow-md
            ${loading
              ? 'bg-blue-400 text-white cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600 text-white hover:shadow-lg'
            }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-3">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              {stage}
            </span>
          ) : (
            '🚀 Analyse Document'
          )}
        </button>
      )}

      {/* Insights Dashboard */}
      {insights && (
        <div className="mt-10 space-y-6">

          {/* Document Type + Word Count */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
              <p className="text-sm text-blue-400 mb-1">Document Type</p>
              <p className="font-bold text-blue-800 text-lg">{insights.documentType}</p>
            </div>
            <div className="bg-purple-50 border border-purple-100 rounded-2xl p-5">
              <p className="text-sm text-purple-400 mb-1">Word Count</p>
              <p className="font-bold text-purple-800 text-lg">{insights.wordCount}</p>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-800 text-lg mb-3">📝 Summary</h2>
            <p className="text-gray-600 leading-relaxed">{insights.summary}</p>
          </div>

          {/* Sentiment */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-800 text-lg mb-3">😊 Sentiment</h2>
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium
                ${insights.sentiment.overall === 'Positive' ? 'bg-green-100 text-green-700' :
                  insights.sentiment.overall === 'Negative' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'}`}>
                {insights.sentiment.overall}
              </span>
              <span className="text-gray-500 text-sm">{insights.sentiment.score}</span>
            </div>
            <p className="text-gray-600 text-sm">{insights.sentiment.explanation}</p>
          </div>

          {/* Key Points */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-800 text-lg mb-3">🔑 Key Points</h2>
            <ul className="space-y-2">
              {insights.keyPoints.map((point, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-600">
                  <span className="text-blue-400 font-bold mt-0.5">→</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Main Topics */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-800 text-lg mb-3">🏷️ Main Topics</h2>
            <div className="flex flex-wrap gap-2">
              {insights.mainTopics.map((topic, i) => (
                <span key={i} className="bg-blue-50 text-blue-700 px-4 py-1 rounded-full text-sm font-medium">
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {/* Action Items */}
          {insights.actionItems.length > 0 && (
            <div className="bg-green-50 border border-green-100 rounded-2xl p-6">
              <h2 className="font-bold text-green-800 text-lg mb-3">✅ Action Items</h2>
              <ul className="space-y-2">
                {insights.actionItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-green-700">
                    <span className="font-bold mt-0.5">{i + 1}.</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Risk Flags */}
          {insights.riskFlags.length > 0 && (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
              <h2 className="font-bold text-red-800 text-lg mb-3">⚠️ Risk Flags</h2>
              <ul className="space-y-2">
                {insights.riskFlags.map((risk, i) => (
                  <li key={i} className="flex items-start gap-3 text-red-700">
                    <span className="font-bold mt-0.5">!</span>
                    {risk}
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}

      {/* Q&A Chat Section */}
      {insights && (
        <div className="mt-8 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-blue-500 px-6 py-4">
            <h2 className="font-bold text-white text-lg">💬 Ask anything about your document</h2>
            <p className="text-blue-100 text-sm">Powered by AI — ask questions and get instant answers</p>
          </div>

          {/* Chat Messages */}
          <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {chatMessages.length === 0 && (
              <div className="text-center text-gray-400 py-8">
                <p className="text-3xl mb-2">🤖</p>
                <p>Ask me anything about your document!</p>
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  {['What is this document about?', 'What are the main conclusions?', 'List all dates mentioned'].map((q, i) => (
                    <button
                      key={i}
                      onClick={() => setQuestion(q)}
                      className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-sm hover:bg-blue-100"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed
                  ${msg.role === 'user'
                    ? 'bg-blue-500 text-white rounded-br-none'
                    : 'bg-gray-100 text-gray-700 rounded-bl-none'
                  }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-500 px-4 py-3 rounded-2xl rounded-bl-none text-sm">
                  🤖 Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="border-t border-gray-100 p-4 flex gap-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleChat()}
              placeholder="Ask a question about your document..."
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400"
            />
            <button
              onClick={handleChat}
              disabled={chatLoading || !question.trim()}
              className={`px-6 py-3 rounded-xl font-medium text-sm transition-all
                ${chatLoading || !question.trim()
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
            >
              Send
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default UploadPage