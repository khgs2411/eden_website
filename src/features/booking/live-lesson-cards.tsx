import { MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ClassSummary } from "@class-kit/react";
import { lessonGroups, whatsappUrl } from "@/data/site";
import { toIsrael } from "@/lib/israel-time";
import { EDanceStyle, styleOf, CLASS_NOTE } from "./class-fields";
import { useBooking, classState, latestRegistration, placesLeft } from "./booking-context";
import { ClassAction } from "./ticket";
import { TicketShell, TicketTime } from "@/components/lessons/ticket-shell";

export function LiveLessonCards({ style }: { style: EDanceStyle }) {
	const { t } = useTranslation();
	const booking = useBooking();
	const groups = new Map<string, ClassSummary[]>();
	for (const lesson of booking?.classes ?? []) {
		if (styleOf(lesson.category) !== style) continue;
		const key = JSON.stringify([lesson.name, lesson.location]);
		const group = groups.get(key);
		if (group) group.push(lesson);
		else groups.set(key, [lesson]);
	}
	const hipHop = style === EDanceStyle.HipHop;
	const link = hipHop ? lessonGroups[1].lessons[0].signupUrl : whatsappUrl;
	return groups.size ? Array.from(groups, ([key, sessions]) => {
		const first = sessions[0]!;
		const date = toIsrael(first.startsAt).date;
		const nearest = sessions.filter((session) => toIsrael(session.startsAt).date === date);
		return <TicketShell key={key} startsAt={first.startsAt}>
				<h3 className="font-display text-xl font-bold uppercase leading-tight tracking-[0.04em]">{first.name}</h3>
				<p className="flex items-start gap-1.5 text-sm font-semibold leading-5 text-muted-foreground"><MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />{first.location}</p>
				{nearest.map((session) => <div key={session.id} className="mt-2 border-t border-border pt-3">
					<div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1">
						<div className="grid"><TicketTime startsAt={session.startsAt} endsAt={session.endsAt} />
							{typeof session.customData?.[CLASS_NOTE] === "string" && <span className="text-sm">{session.customData[CLASS_NOTE]}</span>}
							{classState(session, latestRegistration(booking?.registrations ?? [], session.id)) === "open" && <span className="text-sm text-muted-foreground">{t("booking.places", { count: placesLeft(session) })}</span>}
						</div>
						<ClassAction lesson={session} />
					</div>
				</div>)}
				<a className="quiet-link mt-1 border-t border-border" href={link} target="_blank" rel="noreferrer">{t(hipHop ? "booking.club" : "booking.ask")}</a>
		</TicketShell>;
	}) : <p className="text-sm font-semibold text-muted-foreground">{t("booking.emptyTitle")}</p>;
}
