import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-3 py-8">
        <h1 className="text-4xl font-bold text-white">
          Recall <span className="text-indigo-400">OS</span>
        </h1>
        <p className="text-slate-400 text-lg">
          Find anything you&apos;ve ever seen, heard, or saved.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/ingest" className="group bg-slate-900 border border-slate-700 hover:border-indigo-500 rounded-xl p-6 transition-colors">
          <div className="text-2xl mb-2">📥</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">
            Ingest
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Upload WhatsApp exports, paste text, save links and files.
          </p>
        </Link>

        <Link href="/search" className="group bg-slate-900 border border-slate-700 hover:border-indigo-500 rounded-xl p-6 transition-colors">
          <div className="text-2xl mb-2">🔍</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">
            Search
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Keyword + semantic search across everything captured.
          </p>
        </Link>

        <Link href="/ask" className="group bg-slate-900 border border-slate-700 hover:border-indigo-500 rounded-xl p-6 transition-colors">
          <div className="text-2xl mb-2">🤖</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">
            Ask Recall
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Ask natural language questions, get cited answers.
          </p>
        </Link>

        <Link href="/suggestions" className="group bg-slate-900 border border-slate-700 hover:border-indigo-500 rounded-xl p-6 transition-colors">
          <div className="text-2xl mb-2">✅</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">
            Suggestions
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Review AI-detected tasks and deadlines. You approve.
          </p>
        </Link>
      </div>

      <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 text-sm text-slate-400">
        <p className="font-medium text-slate-300 mb-1">Demo flow</p>
        <p>1. Go to <strong className="text-slate-200">Ingest</strong> → upload a WhatsApp export (.txt)</p>
        <p>2. Go to <strong className="text-slate-200">Ask Recall</strong> → ask &quot;what was the internship link sent last month?&quot;</p>
        <p>3. Go to <strong className="text-slate-200">Suggestions</strong> → approve the detected deadline</p>
      </div>
    </div>
  )
}
