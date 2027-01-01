import { useProductContext } from "@class-kit/react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Note } from "@/components/ui/note";
import { PageHead } from "@/components/ui/page-head";
import { pageHref } from "@/lib/page";
import { findPasswordProblem, type PasswordProblem } from "../password-rules";

// The emailed token is held in memory only: it leaves the address bar when read and never reaches storage.
let heldToken: string | null = null;

type Step = "choosing" | "done" | "noLink" | "linkUnusable";
type Problem = PasswordProblem | "rateLimited" | "failed";

export function ResetPage() {
	const { t } = useTranslation();
	const { client, signOut } = useProductContext();
	const [token] = useState(() => (heldToken = client!.auth.takePasswordResetToken() ?? heldToken));
	const [step, setStep] = useState<Step>(token ? "choosing" : "noLink");
	const [password, setPassword] = useState("");
	const [repeated, setRepeated] = useState("");
	const [problem, setProblem] = useState<Problem | null>(null);
	const [busy, setBusy] = useState(false);

	async function submit(event: FormEvent) {
		event.preventDefault();
		const invalid = findPasswordProblem(password, repeated);
		if (invalid) return setProblem(invalid);
		setBusy(true);
		setProblem(null);
		try {
			const { status } = await client!.auth.completePasswordReset({ token: token!, password });
			if (status === "password_reset") {
				heldToken = null;
				setStep("done");
				// ClassKit has ended every session; this clears the one this browser still holds.
				await signOut().catch(() => {});
				return;
			}
			if (status === "reset_token_invalid" || status === "bad_request") {
				heldToken = null;
				return setStep("linkUnusable");
			}
			setProblem(status === "rate_limited" ? "rateLimited" : "failed");
		} catch {
			setProblem("failed");
		}
		setBusy(false);
	}

	const kicker = t("reset.kicker");

	if (step === "done") {
		return (
			<>
				<PageHead key={step} kicker={kicker} title={t("reset.doneTitle")} subtitle={t("reset.done")} />
				<Button asChild className="h-11 w-full">
					<a href={pageHref("auth")}>{t("reset.signIn")}</a>
				</Button>
			</>
		);
	}
	if (step !== "choosing") {
		return (
			<>
				<PageHead key={step} kicker={kicker} title={t("reset.resetTitle")} />
				<Note error>{t(`reset.${step}`)}</Note>
				<Button asChild className="h-11 w-full">
					<a href={pageHref("forgot")}>{t("reset.newLink")}</a>
				</Button>
			</>
		);
	}

	return (
		<>
			<PageHead key={step} kicker={kicker} title={t("reset.resetTitle")} subtitle={t("reset.resetIntro")} />
			<form className="grid gap-4" noValidate onSubmit={(event) => void submit(event)}>
				<Field label={t("reset.newPassword")} hint={t("reset.hint")} type="password" name="password" autoComplete="new-password" dir="ltr" value={password} onChange={(event) => setPassword(event.target.value)} />
				<Field label={t("reset.repeatPassword")} type="password" name="repeated" autoComplete="new-password" dir="ltr" value={repeated} onChange={(event) => setRepeated(event.target.value)} />
				{problem && <Note error>{t(`reset.${problem}`)}</Note>}
				<Button type="submit" className="h-11 w-full bg-foreground font-display font-bold uppercase tracking-[0.14em] text-background" disabled={busy}>
					{t("reset.save")}
				</Button>
			</form>
		</>
	);
}
