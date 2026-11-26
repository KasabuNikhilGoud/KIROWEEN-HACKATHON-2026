'use client'

import { useState } from 'react'
import { ask } from '@/lib/api'
import type { AskResponse, Citation } from '@/types'
import { SourceModal } from '@/components/SourceModal'

export default function AskPage() {
  const [question, setQuestion] = useState('')
  const [response, setResponse] = useState<AskResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(null)
  const userId = typeof window !== 'undefined'
    ? localStorage.getItem('recall_user_id') || 'demo-user'
    : 'demo-user'

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault()
    if (!question.trim()) return
    setLoading(true)
    setError(null)
    setResponse(null)
    try {
      const result = await ask(question, userId)
      setResponse(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  const isNotFound = response?.answer?.toLowerCase().includes('not found in your captured')

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Ask Recall</h1>
      <p className="text-slate-400 text-sm">
        Ask anything about your captured information. Every answer cites its source.
      </p>

      <form onSubmit={handleAsk} className="flex gap-3">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder='e.g. "What was the internship link sent last month?"'
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium px-5 py-3 rounded-xl transition-colors whitespace-nowrap"
        >
          {loading ? '...' : 'Ask'}
        </button>
      </form>

      {loading && (
        <div className="text-center py-8 text-slate-400">
          <div className="inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm">Searching your information...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {response && !loading && (
        <div className="space-y-4">
          {/* Answer */}
          <div className={`rounded-xl p-5 ${isNotFound ? 'bg-slate-800 border border-slate-700' : 'bg-indigo-950/50 border border-indigo-800'}`}>
            <p className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">Answer</p>
            <p className={`text-sm leading-relaxed ${isNotFound ? 'text-slate-500 italic' : 'text-slate-200'}`}>
              {response.answer}
            </p>
            {response.chunks_used > 0 && (
              <p className="text-xs text-slate-600 mt-3">
                Based on {response.chunks_used} source chunk{response.chunks_used !== 1 ? 's' : ''}
              </p>
            )}
          </div>

          {/* Source timeline */}
          {response.citations.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-3 uppercase tracking-wide">
                Sources
              </p>
              <div className="space-y-2">
                {response.citations.map((cit, idx) => (
                  <button
                    key={cit.item_id}
                    onClick={() => setSelectedCitation(cit)}
                    className="w-full text-left bg-slate-900 border border-slate-700 hover:border-indigo-500 rounded-lg p-3 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-indigo-400 text-xs font-mono">[{idx + 1}]</span>
                      {cit.sender && (
                        <span className="bg-indigo-900/50 text-indigo-300 px-2 py-0.5 rounded text-xs">
                          {cit.sender}
                        </span>
                      )}
                      {cit.item_timestamp && (
                        <span className="text-slate-500 text-xs">
                          {new Date(cit.item_timestamp).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed">{cit.content}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {selectedCitation && (
        <SourceModal
          item={{
            item_id: selectedCitation.item_id,
            content: selectedCitation.content,
            sender: selectedCitation.sender,
            item_timestamp: selectedCitation.item_timestamp,
            source_id: selectedCitation.source_id,
          }}
          onClose={() => setSelectedCitation(null)}
        />
      )}
    </div>
  )
}
