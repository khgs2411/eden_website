// Who may see the console. Its code and copy load only for an account that ClassKit lets in.
import { useProductContext } from "@class-kit/react";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/note";
import { ButtonLink } from "@/components/ui/page-link";
import { AuthPage } from "@/features/account/auth-page";
import { oldManageHash, openPage, type ManagerPage } from "@/lib/page";

const Console = lazy(async () => ({ default: (await import("./console")).Console }));

export function ManagerGate({ page, theme, onThemeToggle }: { page: ManagerPage; theme: string; onThemeToggle: () => void }) {
	const { t } = useTranslation();
	const { session, capabilities, loading, error, sessionErrorCode, refreshProductContext } = useProductContext();
	const [retrying, setRetrying] = useState(false);
	useEffect(() => {
		// The console's old address stays in bookmarks.
		if (window.location.hash === oldManageHash) openPage("manage");
	}, []);
	const waiting = (
		<p role="status" className="px-5 pt-24 text-sm text-muted-foreground">
			{t("account.loading")}
		</p>
	);
	async function retry() {
		// The SDK keeps `loading` false while it asks again, so an empty answer would read as no access.
		setRetrying(true);
		await refreshProductContext();
		setRetrying(false);
	}
	if (loading || retrying) return waiting;
	if (!session || sessionErrorCode)
		return (
			<Notice>
				<AuthPage returnTo={page} />
			</Notice>
		);
	if (capabilities.dashboard.can_enter)
		return (
			<Suspense fallback={waiting}>
				<Console page={page} theme={theme} onThemeToggle={onThemeToggle} />
			</Suspense>
		);
	if (error)
		return (
			<Notice>
				<Note error>{t("documents.failed")}</Note>
				<Button variant="outline" onClick={() => void retry()}>
					{t("account.retry")}
				</Button>
			</Notice>
		);
	return (
		<Notice>
			<Note>{t("manage.noAccess")}</Note>
			<ButtonLink href="#home">{t("manage.home")}</ButtonLink>
		</Notice>
	);
}

function Notice({ children }: { children: ReactNode }) {
	return <section className="grid min-h-[70svh] content-start gap-5 px-5 pb-12 pt-24">{children}</section>;
}
