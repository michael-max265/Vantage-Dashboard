// ─────────────────────────────────────────────────────────────────────────────
// Portal.tsx — Renders children into document.body (for tooltips)
// ─────────────────────────────────────────────────────────────────────────────

import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'

interface PortalProps {
  children: ReactNode
  container?: HTMLElement
}

// We read `container ?? document.body` directly — no refs, no effects, no state.
// `document.body` is always available in a browser context and `container` is
// a stable prop value, so there is no stale-closure risk here.
export function Portal({ children, container }: PortalProps) {
  return createPortal(children, container ?? document.body)
}
