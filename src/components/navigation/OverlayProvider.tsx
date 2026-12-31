'use client'

import { MotionConfig } from 'motion/react'
import dynamic from 'next/dynamic'
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { EditorialBanner, MobileMenuItem } from '@/lib/sanity/types'

const SearchDrawer = dynamic(
  () => import('./SearchDrawer').then((mod) => mod.SearchDrawer),
  { ssr: false },
)
const MobileThumbDrawer = dynamic(
  () => import('./MobileThumbDrawer').then((mod) => mod.MobileThumbDrawer),
  { ssr: false },
)
const MobileAppDock = dynamic(
  () => import('./MobileAppDock').then((mod) => mod.MobileAppDock),
  { ssr: false },
)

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
  const [searchMounted, setSearchMounted] = useState(false)
  const [menuMounted, setMenuMounted] = useState(false)
  const [dockMounted, setDockMounted] = useState(false)

  const openSearch = useCallback(() => {
    setMenuOpen(false)
    setDockOpen(false)
    setSearchMounted(true)
    setSearchOpen(true)
  }, [])

  const openMenu = useCallback(() => {
    setSearchOpen(false)
    setDockOpen(false)
    setMenuMounted(true)
    setMenuOpen(true)
  }, [])

  const openDock = useCallback(() => {
    setSearchOpen(false)
    setMenuOpen(false)
    setDockMounted(true)
    setDockOpen(true)
  }, [])

  const closeDock = useCallback(() => {
    setDockOpen(false)
  }, [])

  const toggleDock = useCallback(() => {
    setSearchOpen(false)
    setMenuOpen(false)
    setDockMounted(true)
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
    <MotionConfig reducedMotion="user">
      <OverlayContext.Provider value={value}>
        {children}
        {searchMounted && (
          <SearchDrawer open={searchOpen} onOpenChange={setSearchOpen} />
        )}
        {menuMounted && (
          <MobileThumbDrawer open={menuOpen} onOpenChange={setMenuOpen} items={mobileMenu} />
        )}
        {dockMounted && (
          <MobileAppDock
            open={dockOpen}
            onOpenChange={setDockOpen}
            announcementMessages={announcementMessages}
            campaigns={campaigns}
            onOpenMenu={openMenu}
          />
        )}
      </OverlayContext.Provider>
    </MotionConfig>
  )
}
