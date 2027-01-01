// What a screen shows instead of its content: still loading, failed with a retry, or nothing yet.
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "./button";

export function Loading() {
	const { t } = useTranslation("manager");
	return (
		<p role="status" className="py-6 text-muted-foreground">
			{t("loading")}
		</p>
	);
}

export function Failed({ message, onRetry }: { message: string; onRetry: () => void }) {
	const { t } = useTranslation("manager");
	return (
		<div role="alert" className="grid justify-items-start gap-3 py-6">
			<p>{message}</p>
			<button type="button" className={buttonClass()} onClick={onRetry}>
				{t("retry")}
			</button>
		</div>
	);
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
	return (
		<div className="mx-auto max-w-[430px] px-5 py-15 text-center">
			<h2 className="font-display text-[1.6rem] font-bold">{title}</h2>
			<p className="mt-2 text-muted-foreground">{children}</p>
		</div>
	);
}
