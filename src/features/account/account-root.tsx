import { ProductProvider, useProductContext } from "@class-kit/react";
import { useEffect } from "react";
import { recordSignUpTerms } from "@/features/documents/pending-terms";
import { FeedbackLayer, type FeedbackRootProps } from "@/features/feedback/feedback-root";
import { classKit } from "@/lib/class-kit";
import { openPage, readPage, type Page } from "@/lib/page";
import { AccountPage } from "./account-page";
import { takeAccountSignIn } from "./oauth-return";

export type AccountSession = {
	signedIn: boolean;
	signOut: () => Promise<void>;
};

type AccountRootProps = FeedbackRootProps & {
	page: Page | null;
	onSession: (session: AccountSession) => void;
};

// Loaded lazily by App, so the ClassKit SDK and Supabase stay out of the public bundle.
export default function AccountRoot(props: AccountRootProps) {
	return (
		<ProductProvider client={classKit}>
			<AccountLayer {...props} />
		</ProductProvider>
	);
}

function AccountLayer({ page, onSession, ...feedback }: AccountRootProps) {
	const { client, session, productUser, loading, sessionErrorCode, signOut } = useProductContext();
	const signedIn = !!session && !sessionErrorCode;

	useEffect(() => {
		// ClassKit ended the session: ask for a new sign-in. A reset link is already the way back in.
		if (sessionErrorCode === "session_revoked" && readPage(window.location.hash) !== "reset") openPage("auth");
	}, [sessionErrorCode]);

	useEffect(() => {
		if (loading) return;
		onSession({ signedIn, signOut });
		if (signedIn && takeAccountSignIn()) openPage("profile");
	}, [loading, signedIn, signOut, onSession]);

	const active = !loading && signedIn && productUser?.status === "active";
	useEffect(() => {
		// The tick at sign-up is recorded as soon as the account is active, whichever page shows.
		if (active && client) void recordSignUpTerms(client);
	}, [active, client]);

	return (
		<>
			<FeedbackLayer {...feedback} />
			{page && <AccountPage key={page} page={page} />}
		</>
	);
}
