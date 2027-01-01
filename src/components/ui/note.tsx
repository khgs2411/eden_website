import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A short message inside a page; an error is announced. */
export function Note({ error, children }: { error?: boolean; children: ReactNode }) {
	return (
		<div role={error ? "alert" : "status"} className={cn("grid gap-3 rounded-lg border border-dashed border-border px-3 py-3 text-sm leading-6", error && "border-red-500/60! text-red-500")}>
			{children}
		</div>
	);
}
