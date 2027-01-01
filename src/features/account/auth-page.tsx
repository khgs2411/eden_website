import { useProductContext, type ClassKitClient } from "@class-kit/react";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Consent } from "@/components/ui/consent";
import { Field } from "@/components/ui/field";
import { Note } from "@/components/ui/note";
import { TextLink } from "@/components/ui/page-link";
import { PageHead } from "@/components/ui/page-head";
import { dropSignUpTerms, holdSignUpTerms } from "@/features/documents/pending-terms";
import { useDocument } from "@/features/documents/use-document";
import { openPage, pageHref, type Page } from "@/lib/page";
import { cn } from "@/lib/utils";
import { rememberAccountSignIn, takeAccountSignIn } from "./oauth-return";
import { PASSWORD_MIN_LENGTH } from "./password-rules";

type Tab = "signin" | "signup";
type Problem = "termsRequired" | "emailTaken" | "wrongCredentials" | "failed";

// The SDK passes on the server's message and no code, so these two are told apart by their text.
const problemsByMessage: Record<string, Problem> = {
	"A user with this email already exists.": "emailTaken",
	"Invalid login credentials": "wrongCredentials",
};


/** `returnTo` is where a finished sign-in goes. */
export function AuthPage({ returnTo = "profile" }: { returnTo?: Page }) {
	const { t } = useTranslation();
	const { client, product, session, loading, sessionErrorCode, refreshProductContext } = useProductContext();
	const [tab, setTab] = useState<Tab>("signin");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [accepted, setAccepted] = useState(false);
	const [problem, setProblem] = useState<Problem | null>(null);
	const [busy, setBusy] = useState(false);
	const signedIn = !!session && !sessionErrorCode;
	const terms = useDocument("terms");

	useEffect(() => {
		if (signedIn) openPage(returnTo);
	}, [signedIn, returnTo]);

	const signingUp = tab === "signup" && product?.auth_mode === "open";
	// With no terms to accept, sign-up is closed.
	const closed = signingUp && terms.state.kind !== "published";

	function choose(next: Tab) {
		setTab(next);
		setProblem(null);
	}

	async function attempt(action: () => ReturnType<ClassKitClient["auth"]["signIn"]>) {
		if (signingUp && !accepted) {
			setProblem("termsRequired");
			return false;
		}
		if (signingUp && terms.state.kind === "published") holdSignUpTerms({ version: terms.state.document.version, locale: terms.locale });
		else dropSignUpTerms();
		setProblem(null);
		setBusy(true);
		try {
			const { error } = await action();
			if (!error) return true;
			setProblem(problemsByMessage[error] ?? "failed");
			dropSignUpTerms();
			return false;
		} catch {
			dropSignUpTerms();
			setProblem("failed");
			return false;
		} finally {
			setBusy(false);
		}
	}

	function submit(event: FormEvent) {
		event.preventDefault();
		if (!client) return;
		// A Google start that was abandoned no longer says where to go.
		takeAccountSignIn();
		void attempt(() => (signingUp ? client.auth.signUp(email.trim(), password) : client.auth.signIn(email.trim(), password)));
	}

	async function continueWithGoogle() {
		if (!client) return;
		const started = await attempt(() => {
			rememberAccountSignIn(returnTo);
			return client.auth.signInWithGoogle();
		});
		if (!started) takeAccountSignIn();
	}

	return (
		<>
			<PageHead
				kicker={t("account.kicker")}
				title={t(signingUp ? "auth.signUpTitle" : "account.signInTitle")}
				subtitle={t(signingUp ? "auth.signUpIntro" : "auth.signInIntro")}
			/>
			{sessionErrorCode && <Note>{t("auth.sessionEnded")}</Note>}
			{loading || signedIn ? (
				<p className="text-sm text-muted-foreground">{t("account.loading")}</p>
			) : !product ? (
				<Note error>
					{t("auth.failed")}
					<Button type="button" variant="outline" onClick={() => void refreshProductContext()}>
						{t("account.retry")}
					</Button>
				</Note>
			) : (
				<>
					{product.auth_mode === "open" && (
						<div className="grid grid-cols-2 border-b border-border">
							{(["signin", "signup"] as const).map((name) => (
								<button
									key={name}
									type="button"
									aria-pressed={tab === name}
									className={cn(
										"-mb-px border-b-2 border-transparent py-3 font-display text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground",
										tab === name && "border-accent-foreground text-foreground",
									)}
									onClick={() => choose(name)}>
									{t(name === "signin" ? "account.signInTitle" : "auth.signUpTab")}
								</button>
							))}
						</div>
					)}
					{closed ? (
						terms.state.kind === "loading" ? (
							<p className="text-sm text-muted-foreground">{t("account.loading")}</p>
						) : terms.state.kind === "unpublished" ? (
							<Note>{t("auth.signUpClosed")}</Note>
						) : (
							<Note error>
								{t("documents.failed")}
								<Button type="button" variant="outline" onClick={terms.reload}>
									{t("account.retry")}
								</Button>
							</Note>
						)
					) : (
						<>
							{signingUp && (
								<Consent
									checked={accepted}
									onChange={setAccepted}
									before={t("auth.termsBefore")}
									linkHref={pageHref("terms")}
									linkText={t("documents.terms")}
									after={t("auth.termsAfter")}
								/>
							)}
							{problem && <Note error>{t(`auth.${problem}`)}</Note>}
							{product.google_oauth_enabled && (
								<Button type="button" variant="outline" className="h-11 w-full" disabled={busy} onClick={() => void continueWithGoogle()}>
									<GoogleIcon />
									{t(signingUp ? "auth.googleSignUp" : "auth.googleSignIn")}
								</Button>
							)}
							{product.google_oauth_enabled && product.email_password_enabled && (
								<p className="flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
									{t("auth.orEmail")}
								</p>
							)}
							{product.email_password_enabled && (
								<form className="grid gap-4" onSubmit={submit}>
									<Field
										label={t("auth.email")}
										type="email"
										name="email"
										autoComplete="email"
										dir="ltr"
										required
										value={email}
										onChange={(event) => setEmail(event.target.value)}
									/>
									<Field
										label={t("auth.password")}
										type="password"
										name="password"
										autoComplete={signingUp ? "new-password" : "current-password"}
										dir="ltr"
										required
										minLength={signingUp ? PASSWORD_MIN_LENGTH : undefined}
										value={password}
										onChange={(event) => setPassword(event.target.value)}
									/>
									{!signingUp && (
										<TextLink href={pageHref("forgot")} className="justify-self-start text-sm">
											{t("auth.forgot")}
										</TextLink>
									)}
									<Button
										type="submit"
										className="h-11 w-full bg-foreground font-display font-bold uppercase tracking-[0.14em] text-background"
										disabled={busy}>
										{t(signingUp ? "auth.signUpTitle" : "account.signInTitle")}
									</Button>
								</form>
							)}
						</>
					)}
				</>
			)}
		</>
	);
}

function GoogleIcon() {
	return (
		<svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24" fill="currentColor">
			<path d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.7h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3zM12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1a6 6 0 0 1-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22zM6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9zM12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.5l3.3 2.6A6 6 0 0 1 12 6z" />
		</svg>
	);
}
