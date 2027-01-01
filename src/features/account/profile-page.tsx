import { useProductContext } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/note";
import { PageHead } from "@/components/ui/page-head";
import { AcceptDocument } from "@/features/documents/accept-document";
import { HealthDeclaration } from "@/features/documents/health-declaration";
import { useAcceptances } from "@/features/documents/use-acceptances";
import { pageHref } from "@/lib/page";

export function ProfilePage() {
	const { t } = useTranslation();
	const { session, loading, sessionErrorCode, signOut } = useProductContext();
	const signedIn = !!session && !sessionErrorCode;

	return (
		<>
			<PageHead kicker={t("account.area")} title={t(loading || signedIn ? "account.area" : "profile.signedOut")} />
			{loading ? (
				<p className="text-sm text-muted-foreground">{t("account.loading")}</p>
			) : signedIn ? (
				<>
					<PersonalArea />
					<Button type="button" variant="outline" className="h-11 w-full" onClick={() => void signOut()}>
						{t("account.signOut")}
					</Button>
				</>
			) : (
				<Button asChild className="h-11 w-full">
					<a href={pageHref("auth")}>{t("account.signInTitle")}</a>
				</Button>
			)}
		</>
	);
}

function PersonalArea() {
	const { t } = useTranslation();
	const { session } = useProductContext();
	const { state, reload } = useAcceptances();

	if (state.kind === "loading") return <p className="text-sm text-muted-foreground">{t("account.loading")}</p>;
	if (state.kind === "failed") {
		return (
			<Note error>
				{t("documents.failed")}
				<Button type="button" variant="outline" onClick={reload}>
					{t("account.retry")}
				</Button>
			</Note>
		);
	}
	// Terms are accepted once: any accepted version counts.
	if (!state.acceptances.some((acceptance) => acceptance.documentType === "terms")) {
		return (
			<>
				<Note>{t("profile.acceptTerms")}</Note>
				<AcceptDocument type="terms" context="details" action={t("profile.continue")} onAccepted={reload} />
			</>
		);
	}

	return (
		<>
			<p dir="ltr" className="text-start text-sm text-muted-foreground">
				{session?.user.email}
			</p>
			<HealthDeclaration acceptances={state.acceptances} onSigned={reload} />
		</>
	);
}
