import { useEffect, useRef } from "react";

type PageHeadProps = {
	kicker: string;
	title: string;
	subtitle?: string;
};

/** The heading of a page. A new page starts at the top, with focus on its heading. */
export function PageHead({ kicker, title, subtitle }: PageHeadProps) {
	const heading = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		window.scrollTo(0, 0);
		heading.current?.focus({ preventScroll: true });
	}, [title]);

	return (
		<div className="grid gap-2">
			<p className="font-display text-xs font-bold uppercase tracking-[0.3em] text-accent-foreground">{kicker}</p>
			<h1 ref={heading} tabIndex={-1} className="font-display text-4xl font-bold uppercase leading-tight outline-none">
				{title}
			</h1>
			{subtitle && <p className="text-sm leading-6 text-muted-foreground">{subtitle}</p>}
			<hr className="mt-2 h-px border-0 bg-gradient-to-r from-transparent via-accent-foreground/60 to-transparent" />
		</div>
	);
}
