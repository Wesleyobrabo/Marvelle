'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { EditorialBanner, MobileMenuItem } from '@/lib/sanity/types'
import { MobileAppDock } from './MobileAppDock'
import { MobileThumbDrawer } from './MobileThumbDrawer'
import { SearchDrawer } from './SearchDrawer'

type OverlayContextValue = {
  openSearch: () => void
  openMenu: () => void
  isDockOpen: boolean
  openDock: () => void
  closeDock: () => void
  toggleDock: () => void
}

const OverlayContext = createContext<OverlayContextValue | null>(null)

export function useOverlays(): OverlayContextValue {
  const context = useContext(OverlayContext)
  if (!context) {
    throw new Error('useOverlays must be used inside OverlayProvider')
  }
  return context
}

export function OverlayProvider({
  mobileMenu,
  announcementMessages,
  campaigns,
  children,
}: {
  mobileMenu: MobileMenuItem[]
  announcementMessages: string[]
  campaigns: EditorialBanner[]
  children: ReactNode
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dockOpen, setDockOpen] = useState(false)

  const openSearch = useCallback(() => {
    setMenuOpen(false)
    setDockOpen(false)
    setSearchOpen(true)
  }, [])

  const openMenu = useCallback(() => {
    setSearchOpen(false)
    setDockOpen(false)
    setMenuOpen(true)
  }, [])

  const openDock = useCallback(() => {
    setSearchOpen(false)
    setMenuOpen(false)
    setDockOpen(true)
  }, [])

  const closeDock = useCallback(() => {
    setDockOpen(false)
  }, [])

  const toggleDock = useCallback(() => {
    setSearchOpen(false)
    setMenuOpen(false)
    setDockOpen((current) => !current)
  }, [])

  const value = useMemo(
    () => ({
      openSearch,
      openMenu,
      isDockOpen: dockOpen,
      openDock,
      closeDock,
      toggleDock,
    }),
    [openSearch, openMenu, dockOpen, openDock, closeDock, toggleDock],
  )

  return (
    <OverlayContext.Provider value={value}>
      {children}
      <SearchDrawer open={searchOpen} onOpenChange={setSearchOpen} />
      <MobileThumbDrawer open={menuOpen} onOpenChange={setMenuOpen} items={mobileMenu} />
      <MobileAppDock
        open={dockOpen}
        onOpenChange={setDockOpen}
        announcementMessages={announcementMessages}
        campaigns={campaigns}
        onOpenMenu={openMenu}
      />
    </OverlayContext.Provider>
  )
}
