import { useTranslation } from 'react-i18next'
import type { CSSProperties } from 'react'

import { lessonGroups } from '@/data/site'
import { HeroTicket } from '@/features/booking/hero-ticket'
import type { Theme } from '@/hooks/use-theme'
import { cn } from '@/lib/utils'

type HeroSectionProps = {
  theme: Theme
}

export function HeroSection({ theme }: HeroSectionProps) {
  const { t, i18n } = useTranslation()
  const assetBase = import.meta.env.BASE_URL
  const language = i18n.resolvedLanguage ?? i18n.language ?? 'he'
  const isRtl = language.startsWith('he')
  const movementText = t('hero.movement')
  const movementLines = movementText
    .replace(/\s+לבוגרים\.?$/i, '|לבוגרים.')
    .replace(/^Adult\s+/i, 'Adult|')
    .replace(/\s+for adults\.?$/i, '|for adults.')
    .replace(/\s+для взрослых\.?$/i, '|для взрослых.')
    .split('|')
  const imagePosition = isRtl ? 'left top' : 'right top'
  const imageTransform =
    theme === 'light'
      ? isRtl
        ? 'translate(-8%, -7%) scale(1.14) scaleX(-1)'
        : 'translate(8%, -7%) scale(1.14)'
      : isRtl
        ? 'scale(1.09) scaleX(-1)'
        : 'scale(1.09)'
  const nameLine = [t('hero.noLimits'), t('hero.just')].filter(Boolean).join(' ')
  const headingClassName = cn(
    'font-display font-bold uppercase leading-[0.92] tracking-[-0.035em]',
    'text-[3.1rem]',
  )
  const headingWrapperClassName = cn(
    'ltr:text-left rtl:ms-auto rtl:text-right',
  )
  const movementLineClassName = cn(
    'brush-text leading-[0.75] text-accent-foreground',
    'text-[2.9rem]',
  )

  return (
    <section id="home" data-feedback-section="home" data-feedback-label={t('nav.home')} className="relative flex items-start overflow-visible px-5 pb-40 pt-40">
      <div className="absolute inset-x-0 top-0 z-0 h-[700px] overflow-hidden">
        <img
          src={`${assetBase}assets/${theme === 'dark' ? 'image_1.jpg' : 'image_3.jpg'}`}
          alt=""
          className="hero-image absolute inset-0 z-0 size-full object-cover opacity-95 grayscale dark:opacity-90"
          style={{
            objectPosition: imagePosition,
            '--hero-image-transform': imageTransform,
          } as CSSProperties}
        />
        <div className="absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(250,248,245,0.97)_0%,rgba(250,248,245,0.52)_34%,rgba(250,248,245,0.02)_68%),linear-gradient(180deg,rgba(250,248,245,0)_0%,rgba(250,248,245,0)_42%,rgba(250,248,245,0.82)_67%,rgba(250,248,245,1)_80%,rgba(250,248,245,1)_100%)] rtl:bg-[linear-gradient(270deg,rgba(250,248,245,0.97)_0%,rgba(250,248,245,0.52)_34%,rgba(250,248,245,0.02)_68%),linear-gradient(180deg,rgba(250,248,245,0)_0%,rgba(250,248,245,0)_42%,rgba(250,248,245,0.82)_67%,rgba(250,248,245,1)_80%,rgba(250,248,245,1)_100%)] dark:bg-[linear-gradient(90deg,rgba(0,0,0,0.96)_0%,rgba(0,0,0,0.48)_34%,rgba(0,0,0,0.04)_70%),linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0)_42%,rgba(0,0,0,0.86)_67%,rgba(0,0,0,1)_80%,rgba(0,0,0,1)_100%)] dark:rtl:bg-[linear-gradient(270deg,rgba(0,0,0,0.96)_0%,rgba(0,0,0,0.48)_34%,rgba(0,0,0,0.04)_70%),linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0)_42%,rgba(0,0,0,0.86)_67%,rgba(0,0,0,1)_80%,rgba(0,0,0,1)_100%)]" />
      </div>
      <div className="absolute inset-x-0 top-[444px] z-[2] h-64 bg-gradient-to-b from-transparent via-background to-background" />
      <div className="absolute inset-x-0 -bottom-44 z-[2] h-44 bg-background" />

      <div className="relative z-10 w-full">
        <div className={headingWrapperClassName}>
          <h1 className={headingClassName}>
            <span className="rtl:whitespace-nowrap">{nameLine}</span>
            <br />
            <span className="mt-1 block">
              {movementLines.map((line) => (
                <span key={line} className="block">
                  <span className={movementLineClassName}>{line}</span>
                </span>
              ))}
            </span>
          </h1>
        </div>
        <HeroTicket />
        <div>
          {/* Quick jumps into each lesson group: on a long single column these beat a nav bar. */}
          {/* One line on every width: tightened to fit, and swipeable edge to edge if a language runs long. */}
          <nav className="-mx-5 mt-5 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={t('nav.lessons')}>
            {lessonGroups.map((group) => (
              <a
                key={group.id}
                href={`#group-${group.id}`}
                className="shrink-0 whitespace-nowrap rounded-full border bg-background/40 px-2 py-1.5 font-display text-[0.62rem] font-bold uppercase tracking-[0.04em] backdrop-blur transition"
              >
                {t(`lessons.groupsShort.${group.id}`)}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
