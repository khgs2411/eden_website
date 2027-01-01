import type { ProductChangeRequestStatus } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

/** Filled while there is still something to happen with the request. */
export function StatusTag({ status }: { status: ProductChangeRequestStatus }) {
	const { t } = useTranslation("manager");
	const pending = status === "open" || status === "in_progress";
	return (
		<span
			className={cn(
				"inline-block rounded border px-2 py-0.5 text-sm whitespace-nowrap",
				pending ? "border-accent-foreground bg-accent-foreground text-background" : "border-foreground/40",
			)}>
			{t(`changes.status.${status}`)}
		</span>
	);
}
