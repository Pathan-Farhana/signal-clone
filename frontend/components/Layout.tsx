import React from 'react'
import Link from 'next/link'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#2563eb', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 700 }}>
            S
          </div>
          <div>
            <h1>Signal Clone</h1>
            <div style={{ fontSize: 12, color: '#64748b' }}>Secure messaging with groups and receipts</div>
          </div>
        </div>
        <nav>
          <Link href="/app">Chats</Link>
          <Link href="/contacts">Contacts</Link>
          <Link href="/groups/create">Create Group</Link>
        </nav>
      </header>
      <main className="main-grid">{children}</main>
    </div>
  )
}
