'use client'

import { useState, useRef } from 'react'
import { ingestExport, ingestItem } from '@/lib/api'

type Tab = 'export' | 'item'
type ItemType = 'text' | 'link' | 'pdf' | 'image'

export default function IngestPage() {
  const [tab, setTab] = useState<Tab>('export')
  const [userId] = useState(() =>
    typeof window !== 'undefined'
      ? localStorage.getItem('recall_user_id') || 'demo-user'
      : 'demo-user'
  )

  // Export tab state
  const [exportFile, setExportFile] = useState<File | null>(null)
  const [exportLoading, setExportLoading] = useState(false)
  const [exportResult, setExportResult] = useState<{ source_id: string; message_count: number; skipped_count: number } | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Item tab state
  const [itemType, setItemType] = useState<ItemType>('text')
  const [itemContent, setItemContent] = useState('')
  const [itemFile, setItemFile] = useState<File | null>(null)
  const [itemLoading, setItemLoading] = useState(false)
  const [itemResult, setItemResult] = useState<string | null>(null)
  const [itemError, setItemError] = useState<string | null>(null)

  async function handleExportSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!exportFile) return
    setExportLoading(true)
    setExportError(null)
    setExportResult(null)
    try {
      const result = await ingestExport(exportFile, userId)
      setExportResult(result)
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setExportLoading(false)
    }
  }

  async function handleItemSubmit(e: React.FormEvent) {
    e.preventDefault()
    setItemLoading(true)
    setItemError(null)
    setItemResult(null)
    try {
      const result = await ingestItem({
        userId,
        itemType,
        content: itemContent,
        file: itemFile ?? undefined,
      })
      setItemResult(result.item_id)
      setItemContent('')
    } catch (err) {
      setItemError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setItemLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Ingest</h1>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800">
        <button
          onClick={() => setTab('export')}
          className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
            tab === 'export'
              ? 'border-indigo-400 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Upload Export
        </button>
        <button
          onClick={() => setTab('item')}
          className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
            tab === 'item'
              ? 'border-indigo-400 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Save Item
        </button>
      </div>

      {tab === 'export' && (
        <form onSubmit={handleExportSubmit} className="space-y-4">
          <div
            className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-xl p-8 text-center transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            {exportFile ? (
              <div>
                <p className="text-indigo-400 font-medium">{exportFile.name}</p>
                <p className="text-slate-500 text-sm mt-1">
                  {(exportFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
            ) : (
              <div>
                <p className="text-slate-400">Drop your WhatsApp export here</p>
                <p className="text-slate-500 text-sm mt-1">or click to browse</p>
                <p className="text-slate-600 text-xs mt-2">.txt files only</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              className="hidden"
              onChange={(e) => {
                setExportFile(e.target.files?.[0] ?? null)
                setExportResult(null)
                setExportError(null)
              }}
            />
          </div>

          <button
            type="submit"
            disabled={!exportFile || exportLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {exportLoading ? 'Processing...' : 'Upload & Parse'}
          </button>

          {exportResult && (
            <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 text-sm">
              <p className="text-green-400 font-medium">✓ Import complete</p>
              <p className="text-slate-300 mt-1">
                {exportResult.message_count} messages imported
                {exportResult.skipped_count > 0 && ` (${exportResult.skipped_count} skipped)`}
              </p>
              <p className="text-slate-500 text-xs mt-1">
                AI processing running in background...
              </p>
            </div>
          )}

          {exportError && (
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-sm text-red-400">
              {exportError}
            </div>
          )}
        </form>
      )}

      {tab === 'item' && (
        <form onSubmit={handleItemSubmit} className="space-y-4">
          <div className="flex gap-2">
            {(['text', 'link', 'pdf', 'image'] as ItemType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setItemType(type)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  itemType === type
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {(itemType === 'text' || itemType === 'link') && (
            <textarea
              value={itemContent}
              onChange={(e) => setItemContent(e.target.value)}
              placeholder={itemType === 'link' ? 'https://...' : 'Paste your text here...'}
              rows={5}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-500 resize-none focus:outline-none focus:border-indigo-500"
            />
          )}

          {(itemType === 'pdf' || itemType === 'image') && (
            <div
              className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-xl p-6 text-center transition-colors cursor-pointer"
              onClick={() => document.getElementById('item-file-input')?.click()}
            >
              {itemFile ? (
                <p className="text-indigo-400">{itemFile.name}</p>
              ) : (
                <p className="text-slate-400">Click to select a {itemType.toUpperCase()} file</p>
              )}
              <input
                id="item-file-input"
                type="file"
                accept={itemType === 'pdf' ? '.pdf' : 'image/*'}
                className="hidden"
                onChange={(e) => setItemFile(e.target.files?.[0] ?? null)}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={itemLoading || (!itemContent && !itemFile)}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {itemLoading ? 'Saving...' : 'Save Item'}
          </button>

          {itemResult && (
            <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 text-sm text-green-400">
              ✓ Item saved — AI processing in background
            </div>
          )}

          {itemError && (
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-sm text-red-400">
              {itemError}
            </div>
          )}
        </form>
      )}
    </div>
  )
}
