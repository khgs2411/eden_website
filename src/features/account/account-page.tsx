import { useTranslation } from "react-i18next";
import { PageHead } from "@/components/ui/page-head";
import type { Page } from "@/lib/page";

const heads: Record<Page, { kicker: string; title: string }> = {
	auth: { kicker: "account.kicker", title: "account.signInTitle" },
	forgot: { kicker: "reset.kicker", title: "reset.forgotTitle" },
	reset: { kicker: "reset.kicker", title: "reset.resetTitle" },
	profile: { kicker: "account.kicker", title: "account.area" },
	terms: { kicker: "documents.kicker", title: "documents.terms" },
	health: { kicker: "documents.kicker", title: "documents.health" },
};

export function AccountPage({ page }: { page: Page }) {
	const { t } = useTranslation();

	return (
		<section className="grid min-h-[70svh] content-start gap-5 px-5 pb-12 pt-24">
			<PageHead kicker={t(heads[page].kicker)} title={t(heads[page].title)} />
		</section>
	);
}
