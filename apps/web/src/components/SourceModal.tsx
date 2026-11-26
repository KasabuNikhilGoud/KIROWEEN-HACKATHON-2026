'use client'

import { useEffect } from 'react'

interface SourceModalProps {
  item: {
    item_id: string
    content: string
    sender?: string | null
    item_timestamp?: string | null
    source_id?: string | null
    source_type?: string
  }
  onClose: () => void
}

export function SourceModal({ item, onClose }: SourceModalProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full p-6 shadow-xl">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              {item.sender && (
                <span className="bg-indigo-900/50 text-indigo-300 px-2 py-0.5 rounded text-xs">
                  {item.sender}
                </span>
              )}
              {item.item_timestamp && (
                <span>{new Date(item.item_timestamp).toLocaleString()}</span>
              )}
              {item.source_type && (
                <span className="bg-slate-800 px-2 py-0.5 rounded text-xs">{item.source_type}</span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-200 transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>
        <div className="bg-slate-800 rounded-lg p-4 text-sm leading-relaxed whitespace-pre-wrap break-words">
          {item.content}
        </div>
        {item.source_id && (
          <div className="mt-3 text-xs text-slate-500">
            Source ID: {item.source_id}
          </div>
        )}
      </div>
    </div>
  )
}
