import { cn } from "@/lib/utils";

const tones = {
	plain: "border-foreground/40 hover:bg-muted",
	go: "border-accent-foreground bg-accent-foreground text-background",
	bad: "border-red-500 text-red-500 hover:bg-red-500/10",
};

export function buttonClass(tone: keyof typeof tones = "plain") {
	return cn("min-h-10 cursor-pointer rounded border-[1.5px] px-4 font-display text-base font-bold disabled:cursor-default disabled:opacity-50", tones[tone]);
}
