import { useProductContext } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/note";
import { ButtonLink } from "@/components/ui/page-link";
import { PageHead } from "@/components/ui/page-head";
import { AcceptDocument } from "@/features/documents/accept-document";
import { HealthDeclaration } from "@/features/documents/health-declaration";
import { useAcceptances } from "@/features/documents/use-acceptances";
import { pageHref } from "@/lib/page";
import { MyRegistrations } from "@/features/booking/lessons-page";
import { DancerCard } from "@/features/cards/card-ticket";
import { ProfileForm } from "./profile-form";
import { useProfile } from "./use-profile";

export function ProfilePage() {
	const { t } = useTranslation();
	const { session, loading, sessionErrorCode, signOut } = useProductContext();

	if (loading) {
		return (
			<>
				<PageHead kicker={t("account.area")} title={t("account.area")} />
				<p className="text-sm text-muted-foreground">{t("account.loading")}</p>
			</>
		);
	}
	if (!session || sessionErrorCode) {
		return (
			<>
				<PageHead kicker={t("account.area")} title={t("profile.signedOut")} />
				<ButtonLink href={pageHref("auth")}>{t("account.signInTitle")}</ButtonLink>
			</>
		);
	}

	return (
		<>
			<SignedIn key={session.user.id} email={session.user.email ?? ""} />
			<Button type="button" variant="outline" className="h-11 w-full" onClick={() => void signOut()}>
				{t("account.signOut")}
			</Button>
		</>
	);
}

/** The personal area, behind the two things asked once: the terms, then a name. */
function SignedIn({ email }: { email: string }) {
	const { t } = useTranslation();
	const terms = useAcceptances();
	const profile = useProfile();
	const area = t("account.area");

	if (terms.state.kind === "failed" || profile.state.kind === "failed") {
		return (
			<>
				<PageHead kicker={area} title={area} />
				<Note error>
					{t("documents.failed")}
					<Button
						type="button"
						variant="outline"
						onClick={() => {
							terms.reload();
							profile.reload();
						}}
					>
						{t("account.retry")}
					</Button>
				</Note>
			</>
		);
	}
	if (terms.state.kind === "loading" || profile.state.kind === "loading") {
		return (
			<>
				<PageHead kicker={area} title={area} />
				<p className="text-sm text-muted-foreground">{t("account.loading")}</p>
			</>
		);
	}

	const { acceptances } = terms.state;
	const { values } = profile.state;

	// Terms are accepted once: any accepted version counts.
	if (!acceptances.some((acceptance) => acceptance.documentType === "terms")) {
		return (
			<>
				<PageHead kicker={t("profile.completeKicker")} title={t("profile.termsTitle")} subtitle={t("profile.acceptTerms")} />
				<AcceptDocument type="terms" context="details" action={t("profile.continue")} onAccepted={terms.reload} />
			</>
		);
	}
	if (!values.name) {
		return (
			<>
				<PageHead kicker={t("profile.completeKicker")} title={t("profile.nameTitle")} subtitle={t("profile.nameIntro")} />
				<ProfileForm initial={values} action={t("profile.finish")} onSave={profile.save} />
			</>
		);
	}

	return (
		<>
			<PageHead kicker={area} title={t("profile.greeting", { name: values.name })} />
			<DancerCard />
			<MyRegistrations />
			<section className="grid gap-4">
				<h2 className="font-display text-2xl font-bold uppercase">{t("profile.details")}</h2>
				<ProfileForm initial={values} email={email} action={t("profile.save")} onSave={profile.save} />
			</section>
			<HealthDeclaration acceptances={acceptances} onSigned={terms.reload} />
		</>
	);
}
