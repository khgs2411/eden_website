import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ISRAEL_ZONE, toIsrael } from "@/lib/israel-time";

export function TicketShell({ startsAt, children }: { startsAt: string; children: ReactNode }) {
	const { i18n } = useTranslation();
	const date = toIsrael(startsAt).date;
	return (
		<article className="grid w-full grid-cols-[5.25rem_minmax(0,1fr)] rounded-xl border border-border/80 bg-card/80 text-start dark:bg-card/45">
			<div className="ticket-stub relative flex flex-col items-center justify-center gap-2 border-e border-dashed border-border px-2 py-5 text-center font-display">
				<span dir="ltr" className="whitespace-nowrap text-[1.75rem] font-bold leading-none">{Number(date.slice(-2))}<span className="text-accent-foreground">.{Number(date.slice(5, 7))}</span></span>
				<span className="text-sm font-bold leading-tight">{new Intl.DateTimeFormat(i18n.language, { weekday: "long", timeZone: ISRAEL_ZONE }).format(new Date(startsAt))}</span>
			</div>
			<div className="flex min-w-0 flex-col gap-1.5 px-4 py-4">{children}</div>
		</article>
	);
}

export function TicketTime({ startsAt, endsAt }: { startsAt: string; endsAt: string }) {
	return <span dir="ltr" className="inline-block font-display text-lg font-bold leading-tight text-accent-foreground">{toIsrael(startsAt).time} – {toIsrael(endsAt).time}</span>;
}
