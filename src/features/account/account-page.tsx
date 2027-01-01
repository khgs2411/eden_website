import { LessonsPage } from "@/features/booking/lessons-page";
import { peekAccountSignIn } from "./oauth-return";
import { DocumentPage } from "@/features/documents/document-page";
import type { AccountPageName } from "@/lib/page";
import { AuthPage } from "./auth-page";
import { ForgotPage } from "./password-reset/forgot-page";
import { ResetPage } from "./password-reset/reset-page";
import { ProfilePage } from "./profile-page";

export function AccountPage({ page }: { page: AccountPageName }) {
	return (
		<section className="grid min-h-[70svh] content-start gap-5 px-5 pb-12 pt-24">
			<PageBody page={page} />
		</section>
	);
}

function PageBody({ page }: { page: AccountPageName }) {
	switch (page) {
		case "auth":
			return <AuthPage returnTo={peekAccountSignIn() ?? "profile"} />;
		case "lessons":
			return <LessonsPage />;
		case "profile":
			return <ProfilePage />;
		case "terms":
			return <DocumentPage type="terms" />;
		case "health":
			return <DocumentPage type="health_declaration" />;
		case "forgot":
			return <ForgotPage />;
		case "reset":
			return <ResetPage />;
	}
}
