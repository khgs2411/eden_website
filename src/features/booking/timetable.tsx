import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionHeading } from '@/components/ui/section-heading'
import { addDays, israelToday, toIsrael, weekdayOf } from '@/lib/israel-time'
import { useBooking, placesLeft, classState, latestRegistration } from './booking-context'
import { ClassAction } from './ticket'
import { BookingStatus } from './lessons-page'
const dayMonth = (date: string) => ({ day: Number(date.slice(-2)), month: Number(date.slice(5, 7)) })
const weekday = (date: string, language: string, width: 'long' | 'narrow' = 'long') => new Intl.DateTimeFormat(language, { weekday: width, timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'))

const lastWeek = 2
const short = (date: string) => { const { day, month } = dayMonth(date); return `${day}.${month}` }

export function Timetable() {
  const { t, i18n } = useTranslation()
  const booking = useBooking()
  const sessions = booking?.classes ?? []
  const today = israelToday()
  const start = addDays(today, -weekdayOf(today))
  const [week, setWeek] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const language = i18n.resolvedLanguage ?? 'he'
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, week * 7 + index))
  const on = (date: string) => sessions.filter((session) => toIsrael(session.startsAt).date === date)
  const shown = days.filter((date) => on(date).length > 0 && (!chosen || chosen === date))
  const turn = (step: number) => { setWeek(week + step); setChosen(null) }

  return (
    <div id="timetable" className="scroll-mt-20" data-feedback-section="timetable" data-feedback-label={t('booking.timetable')}>
      <SectionHeading index={1} title={t('booking.timetable')} />

      {booking?.kind !== "loaded" ? <BookingStatus /> : <>
      <div className="flex items-center justify-between">
        <button type="button" className="week-turn" disabled={week === 0} aria-label={t('booking.previousWeek')} onClick={() => turn(-1)}>
          <ChevronLeft className="size-5 rtl:-scale-x-100" />
        </button>
        <p className="font-display text-lg font-bold" aria-live="polite">
          {week === 0 ? t('booking.thisWeek') : week === 1 ? t('booking.nextWeek') : <bdi dir="ltr">{short(days[0])} - {short(days[6])}</bdi>}
        </p>
        <button type="button" className="week-turn" disabled={week === lastWeek} aria-label={t('booking.followingWeek')} onClick={() => turn(1)}>
          <ChevronRight className="size-5 rtl:-scale-x-100" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1">
        {days.map((date) => {
          const has = on(date).length > 0
          return (
            <button
              key={date}
              type="button"
              disabled={!has}
              aria-pressed={chosen === date}
              aria-label={`${weekday(date, language)} ${short(date)}`}
              onClick={() => setChosen(chosen === date ? null : date)}
              className={`day ${has ? 'day-has' : ''} ${chosen === date ? 'day-chosen' : ''}`}
            >
              <span className="text-xs font-semibold">{weekday(date, language, 'narrow')}</span>
              <span className="font-display text-xl font-bold leading-none">{dayMonth(date).day}</span>
            </button>
          )
        })}
      </div>

      {shown.length === 0 && <p className="mt-6 text-base font-semibold text-muted-foreground">{t('booking.emptyTitle')}</p>}
      {shown.map((date) => (
        <div key={date} className="mt-6">
          <h3 className="font-display text-lg font-bold text-accent-foreground">
            {weekday(date, language)}, <bdi dir="ltr">{short(date)}</bdi>
          </h3>
          <ul className="mt-1">
            {on(date).map((session) => (
              <li key={session.id} className="border-b border-border py-3.5">
                <div className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-3">
                  <span className="font-display text-xl font-bold leading-7">{toIsrael(session.startsAt).time}</span>
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold uppercase leading-7">{session.name}</p>
                    <p className="text-sm font-semibold leading-5 text-muted-foreground">{session.location}</p>
                    <div className="mt-2 flex min-h-11 flex-wrap items-center justify-between gap-2">
                      {classState(session, latestRegistration(booking.registrations, session.id)) === "open" && <span className="text-sm text-muted-foreground">{t("booking.places", { count: placesLeft(session) })}</span>}
                      <span className="ms-auto"><ClassAction lesson={session} /></span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
      </>}
    </div>
  )
}
