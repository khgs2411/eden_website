import { useId, useState } from "react";
import type { ClassSummary, CustomerRegistration } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { useModal } from "@/components/ui/use-modal";
import { Button } from "@/components/ui/button";
import { ISRAEL_ZONE, toIsrael } from "@/lib/israel-time";
import { CLASS_NOTE, TICKET_LINK, ticketLinkOf } from "./class-fields";
import { classState, latestRegistration, placesLeft, useBooking } from "./booking-context";

export function ClassAction({ lesson }: { lesson: ClassSummary }) {
	const { t } = useTranslation();
	const booking = useBooking();
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState("");
	if (!booking) return null;
	const registration = latestRegistration(booking.registrations, lesson.id);
	const state = classState(lesson, registration);
	async function act() {
		if (!booking || busy) return;
		if (state === "approved" && !window.confirm(t("booking.confirmCancel"))) return;
		setBusy(true);
		try {
			setMessage(await (state === "open" ? booking.register(lesson) : booking.cancel(registration!)));
		} finally {
			setBusy(false);
		}
	}
	return (
		<div className="flex flex-wrap items-center gap-2">
			{state === "external" ? (
				<a className="font-bold text-accent-foreground underline" href={ticketLinkOf(lesson.customData?.[TICKET_LINK])} target="_blank" rel="noreferrer">{t("booking.external")}</a>
			) : state === "open" ? (
				<Button disabled={busy} onClick={() => void act()}>{t(booking.signedIn ? "booking.register" : "booking.signIn")}</Button>
			) : (
				<>
					<span className="border border-current px-2 py-1 text-sm font-bold">{t(`booking.${state}`)}</span>
					{(state === "pending" || state === "approved") && registration?.canCancel && (
						<button className="text-sm underline" disabled={busy} onClick={() => void act()}>{t(state === "pending" ? "booking.withdraw" : "booking.cancel")}</button>
					)}
				</>
			)}
			{message && <p role="status" className="w-full text-sm">{t(`booking.${message}`)}</p>}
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
		<article className="flex overflow-hidden rounded-md border border-border bg-card">
			<div className="grid w-20 shrink-0 content-center gap-1 border-e border-dashed border-border px-2 text-center font-display">
				<b className="text-xl" dir="ltr">{date}</b><span className="text-xs">{weekday}</span>
			</div>
			<div className="grid min-w-0 flex-1 gap-2 p-3">
				<h3 className="font-display text-xl font-bold">{lesson.name}</h3>
				{typeof note === "string" && <p className="text-sm">{note}</p>}
				<p dir="ltr" className="text-start font-bold">{time}</p>
				<p className="text-sm text-muted-foreground">{lesson.location}</p>
				{state === "open" && <p className="text-sm">{t("booking.places", { count: placesLeft(lesson) })}</p>}
				<button className="justify-self-start underline text-sm" aria-expanded={details} onClick={() => setDetails(!details)}>{t("booking.details")}</button>
				<dialog ref={drawer} aria-labelledby={heading} onCancel={(event) => { event.preventDefault(); setDetails(false); }} className="fixed inset-x-0 top-auto bottom-0 mx-auto w-full max-w-(--shell-width) rounded-t-xl bg-background p-5 text-foreground backdrop:bg-black/60">
					<div className="grid gap-2 text-sm">
						<button className="justify-self-end underline" onClick={() => setDetails(false)}>{t("feedback.close")}</button>
						<h2 id={heading} className="font-display text-2xl font-bold">{lesson.name}</h2>
						<p>{date} · {time}</p><p>{lesson.location}</p>
						<p>{t("booking.places", { count: placesLeft(lesson) })}</p>
						<p>{t(lesson.registrationPolicy === "auto_approve" ? "booking.autoApproval" : "booking.manualApproval")}</p>
						{lesson.cancellationCutoffHours !== undefined && <p>{t("booking.cutoff", { hours: lesson.cancellationCutoffHours })}</p>}
						{registration && !registration.canCancel && <p>{t("booking.cancelClosed")}</p>}
					</div>
				</dialog>
				<ClassAction lesson={lesson} />
			</div>
		</article>
	);
}

export function RegistrationTicket({ registration }: { registration: CustomerRegistration }) {
	const { t } = useTranslation();
	const booking = useBooking();
	const lesson = booking?.classes.find((item) => item.id === registration.classId);
	if (lesson && registration.class.lifecycleStatus !== "cancelled") return <ClassTicket lesson={lesson} />;
	const status = registration.class.lifecycleStatus === "cancelled" ? "classCancelled" : registration.status === "rejected" ? "declined" : registration.status;
	return <article className="grid gap-2 rounded border border-border p-4"><h3 className="font-display text-xl">{registration.class.name}</h3><p>{toIsrael(registration.class.startsAt).date} · {toIsrael(registration.class.startsAt).time}</p><p>{t(`booking.${status}`)}</p></article>;
}
