import type { AnchorHTMLAttributes, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ISRAEL_ZONE, toIsrael } from "@/lib/israel-time";

type TicketContent = { startsAt: string; stub?: never } | { startsAt?: never; stub: ReactNode };
type TicketLink = AnchorHTMLAttributes<HTMLAnchorElement> & { "data-feedback-section": string; "data-feedback-label": string; "data-feedback-lesson": string };
type TicketShellProps = TicketContent & { children: ReactNode; link?: TicketLink };

export function TicketShell({ startsAt, stub, children, link }: TicketShellProps) {
	const { i18n } = useTranslation();
	const date = startsAt ? toIsrael(startsAt).date : undefined;
	const className = "grid w-full grid-cols-[5.25rem_minmax(0,1fr)] rounded-xl border border-border/80 bg-card/80 text-start dark:bg-card/45";
	const content = <>
		<span className="ticket-stub relative flex flex-col items-center justify-center gap-2 border-e border-dashed border-border px-2 py-5 text-center font-display">
			{startsAt && date ? <>
				<span dir="ltr" className="whitespace-nowrap text-[1.75rem] font-bold leading-none">{Number(date.slice(-2))}<span className="text-accent-foreground">.{Number(date.slice(5, 7))}</span></span>
				<span className="text-sm font-bold leading-tight">{new Intl.DateTimeFormat(i18n.language, { weekday: "long", timeZone: ISRAEL_ZONE }).format(new Date(startsAt))}</span>
			</> : stub}
		</span>
		<div className="flex min-w-0 flex-col gap-1.5 px-4 py-4">{children}</div>
	</>;
	return link ? <a {...link} className={`${className} ${link.className ?? ""}`}>{content}</a> : <article className={className}>{content}</article>;
}

export function TicketTime({ startsAt, endsAt }: { startsAt: string; endsAt: string }) {
	return <span dir="ltr" className="inline-block font-display text-lg font-bold leading-tight text-accent-foreground">{toIsrael(startsAt).time} – {toIsrael(endsAt).time}</span>;
}
