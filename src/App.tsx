import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { hasStoredSession, shouldLoadFeedback } from '@/features/feedback/activation'

import { AmbientBackdrop } from '@/components/layout/ambient-backdrop'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { ClassKitBoundary } from '@/components/layout/class-kit-boundary'
import { HeroSection } from '@/components/sections/hero-section'
import { LessonsSection } from '@/components/sections/lessons-section'
import { PricingPage } from '@/components/sections/pricing-page'
import { PrivateLessonSection } from '@/components/sections/private-lesson-section'
import { BookingContext, type BookingData } from "@/features/booking/booking-context"
import type { AccountSession } from '@/features/account/account-root'
import { useTheme } from '@/hooks/use-theme'
import { getDrawerSide, getPreferredLocale, type DrawerSide } from '@/lib/locale'
import { isManagerPage, isPublicPage, usePage } from '@/lib/page'

// The home page renders immediately; the account chunk loads after the first paint.
const AccountRoot = lazy(() => import('@/features/account/account-root'))

function App() {
  const { t } = useTranslation()
  const page = usePage()
  const [classKitWanted, setClassKitWanted] = useState(shouldLoadFeedback)
  const [booking, setBooking] = useState<BookingData | null>(null)
  const [account, setAccount] = useState<AccountSession | null>(null)
  // The console fills the window, without the site's header, footer and column.
  const inConsole = isManagerPage(page) && !!account?.canManage
  // Once loaded, ClassKit stays loaded.
  if (!classKitWanted && page && !isPublicPage(page)) setClassKitWanted(true)
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setClassKitWanted(true))
    return () => window.cancelAnimationFrame(frame)
  }, [])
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
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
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
        canManage={account?.canManage ?? false}
        signedIn={account ? account.signedIn : hasStoredSession()}
        onSignOut={account?.signOut}
      />}
      {classKitWanted && (
        <ClassKitBoundary>
        <Suspense fallback={page && !isPublicPage(page) && <p className="px-5 pt-24 text-sm text-muted-foreground">{t('account.loading')}</p>}>
          <AccountRoot
            page={page}
            onSession={setAccount}
            onBooking={setBooking}
            theme={theme}
            onThemeToggle={toggleTheme}
            menuOpen={menuOpen}
          />
        </Suspense>
        </ClassKitBoundary>
      )}
      {!inConsole && booking?.signedIn && booking.message && <div className="fixed bottom-4 left-1/2 z-50 flex w-[min(90vw,var(--shell-width))] -translate-x-1/2 items-center justify-between gap-2 rounded border border-border bg-background p-3 shadow-lg"><p role="status">{t(`booking.${booking.message}`)}</p><button className="underline" onClick={booking.dismissMessage}>{t("feedback.close")}</button></div>}
      {page === 'pricing' && (
        <BookingContext.Provider value={booking}>
          <PricingPage />
        </BookingContext.Provider>
      )}
      {!page && (
        <>
          <BookingContext.Provider value={booking}>
          <div className="bg-background">
            <HeroSection theme={theme} />
            <LessonsSection />
          </div>
          <PrivateLessonSection />
          <SiteFooter />
          </BookingContext.Provider>
        </>
      )}
    </main>
    </>
  )
}

export default App
