'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { search as searchApi } from '@/lib/api'
import type { SearchResult } from '@/types'
import { SourceModal } from '@/components/SourceModal'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [selectedItem, setSelectedItem] = useState<SearchResult | null>(null)
  const userId = typeof window !== 'undefined'
    ? localStorage.getItem('recall_user_id') || 'demo-user'
    : 'demo-user'
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  const doSearch = useCallback(
    async (q: string) => {
      if (!q.trim()) {
        setResults([])
        setSearched(false)
        return
      }
      setLoading(true)
      try {
        const data = await searchApi(q, userId)
        setResults(data.results)
        setSearched(true)
      } catch {
        setResults([])
        setSearched(true)
      } finally {
        setLoading(false)
      }
    },
    [userId],
  )

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => doSearch(query), 400)
    return () => clearTimeout(debounceRef.current)
  }, [query, doSearch])

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Search</h1>

      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your captured information..."
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 pr-10"
        />
        {loading && (
          <div className="absolute right-3 top-3 w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {searched && results.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <div className="text-4xl mb-3">🔍</div>
          <p>No results found for &quot;{query}&quot;</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-3">
          <p className="text-slate-500 text-sm">{results.length} result{results.length !== 1 ? 's' : ''}</p>
          {results.map((result) => (
            <button
              key={result.item_id}
              onClick={() => setSelectedItem(result)}
              className="w-full text-left bg-slate-900 border border-slate-700 hover:border-indigo-500 rounded-xl p-4 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                {result.sender && (
                  <span className="bg-indigo-900/50 text-indigo-300 px-2 py-0.5 rounded text-xs">
                    {result.sender}
                  </span>
                )}
                {result.item_timestamp && (
                  <span className="text-slate-500 text-xs">
                    {new Date(result.item_timestamp).toLocaleDateString()}
                  </span>
                )}
                <span className="text-slate-600 text-xs ml-auto">{result.source_type}</span>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed line-clamp-3">{result.content}</p>
              <div className="mt-2 text-xs text-slate-600">
                score: {result.hybrid_score.toFixed(3)}
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedItem && (
        <SourceModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  )
}
