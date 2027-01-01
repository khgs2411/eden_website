import { useTranslation } from 'react-i18next'

import { classState, latestRegistration, placesLeft, useBooking } from './booking-context'
import { ClassAction } from './ticket'
import { BookingStatus } from './lessons-page'
import { toIsrael, ISRAEL_ZONE } from '@/lib/israel-time'
import { pageHref } from '@/lib/page'
import { CardSpots } from "@/features/cards/card-ticket";
import { getCardTotal } from "@/features/cards/card-stock";
import { lessonGroups } from '@/data/site'

export function HeroTicket() {
  const { t, i18n } = useTranslation()
  const booking = useBooking()
  const sessions = booking?.classes ?? []
  const statusOf = (lesson: typeof sessions[number]) => classState(lesson, latestRegistration(booking?.registrations ?? [], lesson.id))
  const language = i18n.resolvedLanguage ?? 'he'
  const booked = sessions.find((session) => statusOf(session) === 'approved')
  const session = booked ?? sessions.find((candidate) => statusOf(candidate) === 'open')

  if (booking?.kind !== "loaded") return <div className="admit admit-plain mt-8 min-h-48 p-5"><BookingStatus /></div>
  if (!session)
    return (
      <div className="admit admit-plain mt-8 min-h-48 p-5">
        <p className="font-display text-xl font-bold leading-tight">{t('booking.emptyTitle')}</p>
        <p className="mt-1 text-sm font-semibold">{t('booking.emptyBody')}</p>
        <a className="admit-button mt-4" href={lessonGroups[0].notice.href} target="_blank" rel="noreferrer">{t('booking.emptyCta')}</a>
      </div>
    )

  const card = booking.card.kind === "loaded" ? booking.card : null
  const grant = card?.grant
  const covered = grant && (grant.type.template_id === null || card.classIds.includes(session.id))
  const date = new Date(session.startsAt)
  const day = Number(toIsrael(date).date.slice(-2))
  return (
    <div className="mt-8 min-h-48">
      <article className="admit grid grid-cols-[6.5rem_minmax(0,1fr)]" aria-label={t(booked ? 'booking.yourNext' : 'booking.next')}>
        <div className="flex flex-col items-center justify-center border-e-2 border-dashed border-black/35 px-2 text-center font-display font-bold">
          <span className="text-[3.4rem] leading-[0.9] tracking-[-0.04em]">{day}</span>
          <span className="mt-1 text-lg leading-none">{new Intl.DateTimeFormat(language, { month: 'long', timeZone: ISRAEL_ZONE }).format(date)}</span>
          <span className="mt-1.5 text-xs">{new Intl.DateTimeFormat(language, { weekday: "long", timeZone: ISRAEL_ZONE }).format(date)}</span>
        </div>
        <div className="min-w-0 px-4 py-4">
          <p className="text-sm font-bold">{t(booked ? 'booking.yourNext' : 'booking.next')}</p>
          <p className="mt-0.5 font-display text-[1.45rem] font-bold uppercase leading-tight">{session.name}</p>
          <p className="mt-1 text-sm font-semibold leading-5">
            <span dir="ltr" className="inline-block font-bold">{toIsrael(session.startsAt).time} - {toIsrael(session.endsAt).time}</span>
            <br />
            {session.location}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            {booked ? (
              <>
                <span className="stamp stamp-ink">{t('booking.approved')}</span>
                <a className="admit-link" href={pageHref("profile")}>{t("booking.manage")}</a>
              </>
            ) : (
              <>
                <ClassAction lesson={session} admit />
                <span className="text-sm font-bold">{t('booking.places', { count: placesLeft(session) })}</span>
              </>
            )}
          </div>
        </div>
      </article>
      {covered && grant.remaining_stock !== null && grant.total_stock !== null && (
        <a href={pageHref("profile")} className="mt-3 flex min-h-11 w-full items-center justify-between gap-3 text-start">
          <span className="text-sm font-bold">{t("booking.entriesLeft", { left: grant.remaining_stock, total: getCardTotal(grant.total_stock, grant.remaining_stock) })}</span>
          <span className="text-accent-foreground"><CardSpots total={grant.total_stock} remaining={grant.remaining_stock} hero /></span>
        </a>
      )}

    </div>
  )
}
