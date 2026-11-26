'use client'

import { useState, useEffect, useCallback } from 'react'
import { getSuggestions, approveSuggestion, rejectSuggestion } from '@/lib/api'
import type { SuggestionWithContext } from '@/types'

type FilterStatus = 'pending' | 'approved' | 'rejected' | 'all'

export default function SuggestionsPage() {
  const [suggestions, setSuggestions] = useState<SuggestionWithContext[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterStatus>('pending')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const userId = typeof window !== 'undefined'
    ? localStorage.getItem('recall_user_id') || 'demo-user'
    : 'demo-user'

  const loadSuggestions = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getSuggestions(userId, filter === 'all' ? undefined : filter)
      setSuggestions(data.suggestions)
    } catch {
      setSuggestions([])
    } finally {
      setLoading(false)
    }
  }, [userId, filter])

  useEffect(() => {
    loadSuggestions()
  }, [loadSuggestions])

  async function handleApprove(id: string) {
    setActionLoading(id)
    try {
      await approveSuggestion(id, userId)
      // Optimistic update
      setSuggestions((prev) =>
        filter === 'pending'
          ? prev.filter((s) => s.id !== id)
          : prev.map((s) => (s.id === id ? { ...s, status: 'approved' as const } : s))
      )
    } catch {
      // Revert on failure
      loadSuggestions()
    } finally {
      setActionLoading(null)
    }
  }

  async function handleReject(id: string) {
    setActionLoading(id)
    try {
      await rejectSuggestion(id, userId)
      setSuggestions((prev) =>
        filter === 'pending'
          ? prev.filter((s) => s.id !== id)
          : prev.map((s) => (s.id === id ? { ...s, status: 'rejected' as const } : s))
      )
    } catch {
      loadSuggestions()
    } finally {
      setActionLoading(null)
    }
  }

  const typeColors: Record<string, string> = {
    reminder: 'bg-amber-900/50 text-amber-300',
    tag: 'bg-blue-900/50 text-blue-300',
    'follow-up': 'bg-purple-900/50 text-purple-300',
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Suggestions</h1>
        <p className="text-slate-500 text-sm">AI detects. You decide.</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['pending', 'approved', 'rejected', 'all'] as FilterStatus[]).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
              filter === s
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading && (
        <div className="text-center py-12 text-slate-500">
          <div className="inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && suggestions.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <div className="text-4xl mb-3">✅</div>
          <p>No {filter !== 'all' ? filter : ''} suggestions</p>
          {filter === 'pending' && (
            <p className="text-sm mt-2 text-slate-600">
              Import some content and AI will detect tasks and deadlines.
            </p>
          )}
        </div>
      )}

      <div className="space-y-3">
        {suggestions.map((s) => (
          <div
            key={s.id}
            className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-3"
          >
            {/* Type + status */}
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${typeColors[s.suggestion_type] ?? 'bg-slate-800 text-slate-400'}`}>
                {s.suggestion_type}
              </span>
              {s.status !== 'pending' && (
                <span className={`px-2 py-0.5 rounded text-xs ${s.status === 'approved' ? 'bg-green-900/50 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {s.status}
                </span>
              )}
            </div>

            {/* Payload */}
            {s.payload && Object.keys(s.payload).length > 0 && (
              <div className="bg-slate-800 rounded-lg p-3 text-sm">
                {typeof s.payload.description === 'string' && (
                  <p className="text-slate-300">{s.payload.description}</p>
                )}
                {typeof s.payload.deadline === 'string' && (
                  <p className="text-amber-400 text-xs mt-1">
                    📅 Deadline: {s.payload.deadline}
                  </p>
                )}
              </div>
            )}

            {/* Source context */}
            {s.item_content && (
              <div className="text-xs text-slate-500 border-l-2 border-slate-700 pl-3">
                <div className="flex gap-2 mb-1">
                  {s.item_sender && <span className="text-slate-400">{s.item_sender}</span>}
                  {s.item_timestamp && (
                    <span>{new Date(s.item_timestamp).toLocaleDateString()}</span>
                  )}
                </div>
                <p className="line-clamp-2">{s.item_content}</p>
              </div>
            )}

            {/* Actions */}
            {s.status === 'pending' && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleApprove(s.id)}
                  disabled={actionLoading === s.id}
                  className="flex-1 bg-green-700 hover:bg-green-600 disabled:bg-slate-700 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  {actionLoading === s.id ? '...' : '✓ Approve'}
                </button>
                <button
                  onClick={() => handleReject(s.id)}
                  disabled={actionLoading === s.id}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-700 text-slate-300 text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  {actionLoading === s.id ? '...' : '✗ Reject'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
