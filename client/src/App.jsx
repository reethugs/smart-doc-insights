import UploadPage from './pages/UploadPage'

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📄</span>
            <div>
              <h1 className="font-bold text-gray-800 text-lg leading-tight">Smart Doc Insights</h1>
              <p className="text-xs text-gray-400">AI-powered document analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded-full">
              ● Live
            </span>
            <span className="bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1 rounded-full">
              Powered by Groq AI
            </span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <UploadPage />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-10">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            Built with React, Node.js and Groq AI
          </p>
          <p className="text-gray-300 text-xs mt-1">
            Smart Doc Insights — Upload. Analyse. Understand.
          </p>
        </div>
      </footer>

    </div>
  )
}

export default App