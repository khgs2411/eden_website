import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The unlayered `a` rule in index.css beats Tailwind's utilities, so a link's colour and underline need `!`.

/** A link in running text, seen to be one. */
export function TextLink({ className, ...link }: ComponentProps<"a">) {
	return <a className={cn("text-accent-foreground! underline!", className)} {...link} />;
}

/** A link that looks like the page's button. */
export function ButtonLink(link: ComponentProps<"a">) {
	return (
		<Button asChild className="h-11 w-full text-primary-foreground!">
			<a {...link} />
		</Button>
	);
}
