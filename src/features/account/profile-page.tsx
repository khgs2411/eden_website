import { useProductContext } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { PageHead } from "@/components/ui/page-head";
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
					<p dir="ltr" className="text-start text-sm text-muted-foreground">
						{session.user.email}
					</p>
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
