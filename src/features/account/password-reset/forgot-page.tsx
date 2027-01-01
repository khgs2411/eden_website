import { useProductContext } from "@class-kit/react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Note } from "@/components/ui/note";
import { TextLink } from "@/components/ui/page-link";
import { PageHead } from "@/components/ui/page-head";
import { pageHref } from "@/lib/page";
import { useTurnstile } from "./use-turnstile";

type Problem = "rateLimited" | "botCheckFailed" | "botCheckUnavailable" | "emailUnavailable" | "failed";

const problems: Partial<Record<string, Problem>> = {
	rate_limited: "rateLimited",
	turnstile_failed: "botCheckFailed",
	turnstile_unavailable: "botCheckUnavailable",
	email_unavailable: "emailUnavailable",
};

export function ForgotPage() {
	const { t, i18n } = useTranslation();
	const { client } = useProductContext();
	const { container: turnstileContainer, token: turnstileToken, unavailable, reset: resetTurnstile } = useTurnstile(i18n.language);
	const [email, setEmail] = useState("");
	const [sent, setSent] = useState(false);
	const [busy, setBusy] = useState(false);
	const [problem, setProblem] = useState<Problem | null>(null);
	const shown = problem ?? (unavailable ? "botCheckUnavailable" : null);

	async function submit(event: FormEvent) {
		event.preventDefault();
		if (!turnstileToken || !email.trim()) return;
		setBusy(true);
		setProblem(null);
		try {
			const { status } = await client!.auth.requestPasswordReset({
				email: email.trim(),
				// ClassKit writes the email in Hebrew or English.
				locale: i18n.language === "he" ? "he" : "en",
				turnstileToken,
				resetUrl: `${window.location.origin}${window.location.pathname}${pageHref("reset")}`,
			});
			if (status === "sent") return setSent(true);
			setProblem(problems[status] ?? "failed");
		} catch {
			setProblem("failed");
		}
		resetTurnstile();
		setBusy(false);
	}

	const back = (
		<TextLink href={pageHref("auth")} className="justify-self-start text-sm">
			{t("reset.back")}
		</TextLink>
	);

	if (sent) {
		return (
			<>
				<PageHead key="sent" kicker={t("reset.kicker")} title={t("reset.sentTitle")} />
				<Note>{t("reset.sent")}</Note>
				{back}
			</>
		);
	}

	return (
		<>
			<PageHead key="form" kicker={t("reset.kicker")} title={t("reset.forgotTitle")} subtitle={t("reset.forgotIntro")} />
			<form className="grid gap-4" onSubmit={(event) => void submit(event)}>
				<Field label={t("auth.email")} type="email" name="email" autoComplete="email" dir="ltr" required value={email} onChange={(event) => setEmail(event.target.value)} />
				<div ref={turnstileContainer} />
				{shown && <Note error>{t(`reset.${shown}`)}</Note>}
				<Button type="submit" className="h-11 w-full bg-foreground font-display font-bold uppercase tracking-[0.14em] text-background" disabled={busy || !turnstileToken}>
					{t("reset.send")}
				</Button>
			</form>
			{back}
		</>
	);
}
