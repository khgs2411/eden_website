import { useId, useState } from "react";
import type { ClassSummary, CustomerRegistration } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { useModal } from "@/components/ui/use-modal";
import { ISRAEL_ZONE, toIsrael } from "@/lib/israel-time";
import { TicketShell, TicketTime } from "@/components/lessons/ticket-shell";
import { CLASS_NOTE, TICKET_LINK, ticketLinkOf } from "./class-fields";
import { classState, latestRegistration, placesLeft, useBooking } from "./booking-context";

export function ClassAction({ lesson, admit = false, onComplete }: { lesson: ClassSummary; admit?: boolean; onComplete?: () => void }) {
	const { t } = useTranslation();
	const booking = useBooking();
	const [busy, setBusy] = useState(false);
	if (!booking) return null;
	const registration = latestRegistration(booking.registrations, lesson.id);
	const state = classState(lesson, registration);
	async function act() {
		if (!booking || busy) return;
		if (state === "approved" && !window.confirm(t("booking.confirmCancel"))) return;
		setBusy(true);
		try {
			await (state === "open" ? booking.register(lesson) : booking.cancel(registration!));
		} finally {
			setBusy(false);
			onComplete?.();
		}
	}
	return (
		<div className="flex flex-wrap items-center gap-2">
			{state === "external" ? (
				<a className="book-button book-button-line" href={ticketLinkOf(lesson.customData?.[TICKET_LINK])} target="_blank" rel="noreferrer">{t("booking.external")}</a>
			) : state === "open" ? (
				<button type="button" className={admit ? "admit-button disabled:opacity-50" : "book-button disabled:opacity-50"} disabled={busy} onClick={() => void act()}>{t(booking.signedIn ? "booking.register" : "booking.signIn")}</button>
			) : (
				<>
					<span className={`stamp ${state === "pending" ? "stamp-pending" : ""}`}>{t(`booking.${state}`)}</span>
					{(state === "pending" || state === "approved") && registration?.canCancel && (
						<button className="text-sm underline" disabled={busy} onClick={() => void act()}>{t(state === "pending" ? "booking.withdraw" : "booking.cancel")}</button>
					)}
				</>
			)}
		</div>
	);
}

export function ClassTicket({ lesson }: { lesson: ClassSummary }) {
	const { t, i18n } = useTranslation();
	const booking = useBooking();
	const [details, setDetails] = useState(false);
	const drawer = useModal(details);
	const heading = useId();
	const registration = latestRegistration(booking?.registrations ?? [], lesson.id);
	const state = classState(lesson, registration);
	const date = new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "numeric", timeZone: ISRAEL_ZONE }).format(new Date(lesson.startsAt));
	const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: "long", timeZone: ISRAEL_ZONE }).format(new Date(lesson.startsAt));
	const time = `${toIsrael(lesson.startsAt).time} – ${toIsrael(lesson.endsAt).time}`;
	const note = lesson.customData?.[CLASS_NOTE];
	return (
		<TicketShell startsAt={lesson.startsAt}>
			<h3 className="font-display text-xl font-bold">{lesson.name}</h3>
			{typeof note === "string" && <p className="text-sm">{note}</p>}
			<p><TicketTime startsAt={lesson.startsAt} endsAt={lesson.endsAt} /></p>
			<p className="text-sm text-muted-foreground">{lesson.location}</p>
			{state === "open" && <p className="text-sm text-muted-foreground">{t("booking.places", { count: placesLeft(lesson) })}</p>}
			<dialog ref={drawer} aria-labelledby={heading} onCancel={(event) => { event.preventDefault(); setDetails(false); }} className="fixed inset-x-0 top-auto bottom-0 mx-auto w-full max-w-(--shell-width) rounded-t-xl bg-background p-5 text-foreground backdrop:bg-black/60">
				<div className="grid gap-3 text-sm">
					<button className="justify-self-end underline" onClick={() => setDetails(false)}>{t("feedback.close")}</button>
					<p className="font-bold text-accent-foreground">{t("booking.details")} · {weekday} {date}</p>
					<h2 id={heading} className="font-display text-2xl font-bold">{lesson.name}</h2>
					<dl>
						{[
							[t("booking.time"), <bdi dir="ltr">{time}</bdi>],
							[t("booking.location"), lesson.location],
							...(state === "external" ? [] : [
								[t("booking.placesLabel"), state === "approved" ? t("booking.reserved") : state === "pending" ? t("booking.pending") : state === "full" ? t("booking.full") : t("booking.places", { count: placesLeft(lesson) })],
								[t("booking.approvalLabel"), t(lesson.registrationPolicy === "auto_approve" ? "booking.autoApproval" : "booking.manualApproval")],
								...((state === "approved" || state === "pending") && !registration?.canCancel ? [[t("booking.cancelLabel"), t("booking.cancelClosed")]] : lesson.cancellationCutoffHours !== undefined ? [[t("booking.cancelLabel"), t("booking.cutoff", { hours: lesson.cancellationCutoffHours })]] : []),
							]),
						].map(([label, value]) => <div key={String(label)} className="flex justify-between gap-4 border-b border-border py-3"><dt className="text-muted-foreground">{label}</dt><dd className="text-end font-semibold">{value}</dd></div>)}
					</dl>
					{state === "open" && <ClassAction lesson={lesson} onComplete={() => setDetails(false)} />}
				</div>
			</dialog>
			<div className="mt-2 flex flex-wrap items-center justify-between gap-2">
				<button className="min-h-11 text-sm underline" aria-expanded={details} onClick={() => setDetails(!details)}>{t("booking.details")}</button>
				<ClassAction lesson={lesson} />
			</div>
		</TicketShell>
	);
}

export function RegistrationTicket({ registration }: { registration: CustomerRegistration }) {
	const { t } = useTranslation();
	const booking = useBooking();
	const lesson = booking?.classes.find((item) => item.id === registration.classId);
	if (lesson && registration.class.lifecycleStatus !== "cancelled") return <ClassTicket lesson={lesson} />;
	const status = registration.class.lifecycleStatus === "cancelled" ? "classCancelled" : registration.status === "rejected" ? "declined" : registration.status;
	return <TicketShell startsAt={registration.class.startsAt}>
		<h3 className="font-display text-xl font-bold">{registration.class.name}</h3>
		<p><TicketTime startsAt={registration.class.startsAt} endsAt={registration.class.endsAt} /></p>
		<span className="stamp self-start">{t(`booking.${status}`)}</span>
	</TicketShell>;
}
