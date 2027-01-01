import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { hasStoredSession, shouldLoadFeedback } from '@/features/feedback/activation'

import { AmbientBackdrop } from '@/components/layout/ambient-backdrop'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { HeroSection } from '@/components/sections/hero-section'
import { LessonsSection } from '@/components/sections/lessons-section'
import { PrivateLessonSection } from '@/components/sections/private-lesson-section'
import type { AccountSession } from '@/features/account/account-root'
import { useTheme } from '@/hooks/use-theme'
import { getDrawerSide, getPreferredLocale, type DrawerSide } from '@/lib/locale'
import { isManagerPage, usePage } from '@/lib/page'

// Public visitors never download ClassKit: it loads only for an account or console page, a saved session, or an OAuth return.
const AccountRoot = lazy(() => import('@/features/account/account-root'))

function App() {
  const { t } = useTranslation()
  const page = usePage()
  const [classKitWanted, setClassKitWanted] = useState(shouldLoadFeedback)
  const [account, setAccount] = useState<AccountSession | null>(null)
  // The console fills the window, without the site's header, footer and column.
  const inConsole = isManagerPage(page) && !!account?.canManage
  // Once loaded, ClassKit stays loaded.
  if (!classKitWanted && page) setClassKitWanted(true)
  const leftPage = useRef(page)
  useEffect(() => {
    // The home sections were not mounted while a page showed, so the browser could not scroll to the link's target.
    if (leftPage.current && !page) {
      const target = document.getElementById(window.location.hash.slice(1))
      if (target) target.scrollIntoView()
      else window.scrollTo(0, 0)
    }
    leftPage.current = page
  }, [page])
  const [managerActions, setManagerActions] = useState<ReactNode>(null)
  const onManagerActions = useCallback((actions: ReactNode) => setManagerActions(actions), [])
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const [requestsOpen, setRequestsOpen] = useState(false)
  const openRequests = useCallback(() => {
    setMenuOpen(false)
    setRequestsOpen(true)
  }, [])
  const closeRequests = useCallback(() => setRequestsOpen(false), [])
  const [drawerSide, setDrawerSide] = useState<DrawerSide>(() =>
    getDrawerSide(getPreferredLocale()),
  )

  useEffect(() => {
    const updateDrawerSide = () => setDrawerSide(getDrawerSide(getPreferredLocale()))
    const observer = new MutationObserver(updateDrawerSide)

    observer.observe(document.documentElement, {
      attributeFilter: ['lang'],
      attributes: true,
    })

    window.addEventListener('languagechange', updateDrawerSide)
    window.addEventListener('storage', updateDrawerSide)

    return () => {
      observer.disconnect()
      window.removeEventListener('languagechange', updateDrawerSide)
      window.removeEventListener('storage', updateDrawerSide)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  return (
    <>
    {!inConsole && <AmbientBackdrop />}
    {/* Mobile-first by principle: the site is a phone-width column at every screen size. */}
    <main
      className={
        inConsole
          ? 'relative z-10 bg-background text-foreground'
          : 'relative z-10 mx-auto min-h-screen max-w-(--shell-width) overflow-hidden bg-background text-foreground shadow-[0_0_0_1px_var(--border),0_24px_80px_rgba(0,0,0,0.35)]'
      }
    >
      {!inConsole && <SiteHeader
        drawerSide={drawerSide}
        menuOpen={menuOpen}
        onMenuOpenChange={setMenuOpen}
        onThemeToggle={toggleTheme}
        theme={theme}
        managerActions={managerActions ?? undefined}
        canManage={account?.canManage ?? false}
        signedIn={account ? account.signedIn : hasStoredSession()}
        onSignOut={account?.signOut}
      />}
      {classKitWanted && (
        <Suspense fallback={page && <p className="px-5 pt-24 text-sm text-muted-foreground">{t('account.loading')}</p>}>
          <AccountRoot
            page={page}
            onSession={setAccount}
            theme={theme}
            onThemeToggle={toggleTheme}
            menuOpen={menuOpen}
            requestsOpen={requestsOpen}
            onOpenRequests={openRequests}
            onCloseRequests={closeRequests}
            onManagerActions={onManagerActions}
          />
        </Suspense>
      )}
      {!page && (
        <>
          <div className="bg-background">
            <HeroSection theme={theme} />
            <LessonsSection />
          </div>
          <PrivateLessonSection />
          <SiteFooter />
        </>
      )}
    </main>
    </>
  )
}

export default App
