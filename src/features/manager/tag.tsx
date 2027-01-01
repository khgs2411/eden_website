import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
	plain: "border-foreground/40",
	hot: "border-accent-foreground bg-accent-foreground text-background",
	dash: "border-dashed border-foreground/50",
	bad: "border-red-500 text-red-500",
};

export function Tag({ tone = "plain", children }: { tone?: keyof typeof tones; children: ReactNode }) {
	return <span className={cn("inline-block rounded border px-2 py-0.5 text-sm whitespace-nowrap", tones[tone])}>{children}</span>;
}
