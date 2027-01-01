import { useTranslation } from "react-i18next";
import { PageHead } from "@/components/ui/page-head";
import type { Page } from "@/lib/page";
import { AuthPage } from "./auth-page";
import { ProfilePage } from "./profile-page";

export function AccountPage({ page }: { page: Page }) {
	return (
		<section className="grid min-h-[70svh] content-start gap-5 px-5 pb-12 pt-24">
			<PageBody page={page} />
		</section>
	);
}

const heads = {
	forgot: { kicker: "reset.kicker", title: "reset.forgotTitle" },
	reset: { kicker: "reset.kicker", title: "reset.resetTitle" },
	terms: { kicker: "documents.kicker", title: "documents.terms" },
	health: { kicker: "documents.kicker", title: "documents.health" },
} as const;

function PageBody({ page }: { page: Page }) {
	const { t } = useTranslation();

	switch (page) {
		case "auth":
			return <AuthPage />;
		case "profile":
			return <ProfilePage />;
		default:
			return <PageHead kicker={t(heads[page].kicker)} title={t(heads[page].title)} />;
	}
}
