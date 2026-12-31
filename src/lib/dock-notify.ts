export type DockNotificationKind = 'heart' | 'bag' | 'check'

export type DockNotification = {
  id: number
  kind: DockNotificationKind
  message: string
  action?: 'cart' | 'account'
  durationMs?: number
}

const EVENT_NAME = 'marvelle:dock-notify'

export function notifyDock(input: Omit<DockNotification, 'id'>) {
  if (typeof window === 'undefined') return
  const detail: DockNotification = {
    ...input,
    id: Date.now() + Math.random(),
  }
  window.dispatchEvent(new CustomEvent<DockNotification>(EVENT_NAME, { detail }))
}

export function subscribeDockNotifications(
  handler: (notification: DockNotification) => void,
): () => void {
  if (typeof window === 'undefined') return () => {}
  const listener = (event: Event) => {
    const custom = event as CustomEvent<DockNotification>
    if (custom.detail) handler(custom.detail)
  }
  window.addEventListener(EVENT_NAME, listener)
  return () => window.removeEventListener(EVENT_NAME, listener)
}
