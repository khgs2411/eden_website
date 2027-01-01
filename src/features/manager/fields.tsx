// The console's form fields. A wide field spans both columns of a form.
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const control = "min-h-11 w-full min-w-0 rounded border border-input bg-card px-3 py-2 text-base font-normal disabled:opacity-50";

export function Labelled({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
	return (
		<label className={cn("grid content-start gap-1.5 text-sm font-semibold", wide && "sm:col-span-2")}>
			{label}
			{children}
		</label>
	);
}

export function TextField({ label, wide, className, ...input }: ComponentProps<"input"> & { label: string; wide?: boolean }) {
	return (
		<Labelled label={label} wide={wide}>
			<input className={cn(control, className)} {...input} />
		</Labelled>
	);
}

export function Check({ label, ...input }: Omit<ComponentProps<"input">, "type"> & { label: string }) {
	return (
		<label className="flex min-h-10 cursor-pointer items-center gap-2.5 sm:col-span-2">
			<input type="checkbox" className="size-4.5 accent-accent-foreground" {...input} />
			{label}
		</label>
	);
}
