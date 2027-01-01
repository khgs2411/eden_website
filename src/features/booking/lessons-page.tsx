import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { PageHead } from "@/components/ui/page-head";
import { lessonGroups } from "@/data/site";
import { addDays, israelToday, toIsrael } from "@/lib/israel-time";
import { EDanceStyle, styleOf } from "./class-fields";
import { latestRegistration, useBooking } from "./booking-context";
import { ClassTicket, RegistrationTicket } from "./ticket";

export function WhatsAppNote() {
	const { t } = useTranslation();
	return <p className="border border-dashed border-border p-3 text-sm">{t("booking.updates")} <a className="underline text-accent-foreground" href={lessonGroups[0].notice.href} target="_blank" rel="noreferrer">{t("booking.whatsapp")}</a></p>;
}

export function BookingStatus() {
	const { t } = useTranslation();
	const booking = useBooking();
	return booking?.kind === "failed" ? <p role="status">{t("booking.loadFailed")} <button className="underline" onClick={booking.reload}>{t("account.retry")}</button></p> : <p role="status">{t("account.loading")}</p>;
}

export function LessonsPage() {
	const { t } = useTranslation();
	const booking = useBooking();
	const [style, setStyle] = useState<EDanceStyle | "all">("all");
	const [weeks, setWeeks] = useState(4);
	const classes = booking?.classes ?? [];
	const styles = [EDanceStyle.HipHop, EDanceStyle.Vogue].filter((item) => classes.some((lesson) => styleOf(lesson.category) === item));
	const selected = style === "all" ? classes : classes.filter((lesson) => styleOf(lesson.category) === style);
	const until = addDays(israelToday(), weeks * 7);
	const shown = selected.filter((lesson) => toIsrael(lesson.startsAt).date < until);
	return <>
		<PageHead kicker={t("booking.title")} title={t("booking.title")} />
		{booking?.kind !== "loaded" ? <BookingStatus /> : <>
			<div className="flex flex-wrap gap-2">
				{(["all", ...styles] as const).map((item) => <Button key={item} variant={style === item ? "default" : "outline"} aria-pressed={style === item} onClick={() => { setStyle(item); setWeeks(4); }}>{item === "all" ? t("booking.all") : item === EDanceStyle.HipHop ? "Hip-Hop" : "Vogue"}</Button>)}
			</div>
			{!selected.length && <p>{t("booking.empty")}</p>}
			{shown.map((lesson) => <ClassTicket key={lesson.id} lesson={lesson} />)}
			{shown.length < selected.length && <Button variant="outline" onClick={() => setWeeks((value) => value + 4)}>{t("booking.more")}</Button>}
			<WhatsAppNote />
		</>}
	</>;
}

export function MyRegistrations() {
	const { t } = useTranslation();
	const booking = useBooking();
	const rows = booking?.registrations ?? [];
	const upcoming = rows.filter((row) => (row.status !== "cancelled" || row.class.lifecycleStatus === "cancelled") && latestRegistration(rows, row.classId)?.id === row.id).sort((a, b) => a.class.startsAt.localeCompare(b.class.startsAt));
	return <section className="grid gap-3"><h2 className="font-display text-2xl font-bold">{t("booking.mine")}</h2>{booking?.kind !== "loaded" ? <BookingStatus /> : upcoming.length ? upcoming.map((row) => <RegistrationTicket key={row.id} registration={row} />) : <p>{t("booking.noRegistrations")}</p>}</section>;
}
