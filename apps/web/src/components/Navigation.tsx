'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getSuggestions } from '@/lib/api'

export function Navigation() {
  const pathname = usePathname()
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    const userId = localStorage.getItem('recall_user_id') || 'demo-user'
    getSuggestions(userId, 'pending')
      .then((data) => setPendingCount(data.total))
      .catch(() => setPendingCount(0))
  }, [pathname])

  const links = [
    { href: '/', label: 'Home' },
    { href: '/ingest', label: 'Ingest' },
    { href: '/search', label: 'Search' },
    { href: '/ask', label: 'Ask Recall' },
    { href: '/suggestions', label: 'Suggestions', badge: pendingCount },
  ]

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-4 py-3">
      <div className="max-w-5xl mx-auto flex items-center gap-6">
        <span className="font-bold text-indigo-400 text-lg">Recall OS</span>
        <div className="flex gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium relative px-2 py-1 rounded transition-colors ${
                pathname === link.href
                  ? 'text-indigo-400 bg-slate-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {link.label}
              {link.badge ? (
                <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {link.badge > 9 ? '9+' : link.badge}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
