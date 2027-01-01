import { useId, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Field({ label, hint, ...input }: ComponentProps<typeof Input> & { label: string; hint?: string }) {
	const id = useId();

	return (
		<div className="grid gap-2">
			<Label htmlFor={id}>{label}</Label>
			<Input id={id} aria-describedby={hint ? `${id}-hint` : undefined} className="h-11 bg-card text-base md:text-base" {...input} />
			{hint && (
				<p id={`${id}-hint`} className="text-xs text-muted-foreground">
					{hint}
				</p>
			)}
		</div>
	);
}
