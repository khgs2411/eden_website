export const EDanceStyle = {
	HipHop: "hip-hop",
	Vogue: "vogue",
	Other: "other",
} as const;
export type EDanceStyle = (typeof EDanceStyle)[keyof typeof EDanceStyle];

export const TICKET_LINK = "ticket_link";
export const CLASS_NOTE = "note";

export function styleOf(category: string | null | undefined): EDanceStyle {
	return Object.values(EDanceStyle).find((style) => style === category) ?? EDanceStyle.Other;
}

export function ticketLinkOf(value: unknown): string | undefined {
	if (typeof value !== "string") return;
	try {
		const url = new URL(value);
		if (url.protocol === "https:") return url.href;
	} catch {
		// Invalid addresses are never offered as links.
	}
}
