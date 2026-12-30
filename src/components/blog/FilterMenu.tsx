'use client'

import { useState, type ReactNode } from 'react'

export function FilterMenu({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <aside className="journal-filters">
      <button type="button" aria-controls="journal-menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {label} <span aria-hidden>{open ? '−' : '+'}</span>
      </button>
      <div id="journal-menu" className="journal-menu">
        {children}
      </div>
    </aside>
  )
}
