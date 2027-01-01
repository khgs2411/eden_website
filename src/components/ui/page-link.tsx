import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A link in running text, seen to be one. */
export function TextLink({ className, ...link }: ComponentProps<"a">) {
	return <a className={cn("text-accent-foreground underline", className)} {...link} />;
}

/** A link that looks like the page's button. */
export function ButtonLink(link: ComponentProps<"a">) {
	return (
		<Button asChild className="h-11 w-full">
			<a {...link} />
		</Button>
	);
}
