import { ProductProvider, useProductContext } from "@class-kit/react";
import { useEffect } from "react";
import { recordSignUpTerms } from "@/features/documents/pending-terms";
import { FeedbackLayer, type FeedbackRootProps } from "@/features/feedback/feedback-root";
import { classKit } from "@/lib/class-kit";
import { ManagerGate } from "@/features/manager/manager-gate";
import { isManagerPage, isPublicPage, openPage, readPage, type Page } from "@/lib/page";
import { useBookingData } from "@/features/booking/use-booking-data";
import { BookingContext, type BookingData } from "@/features/booking/booking-context";
import { AccountPage } from "./account-page";
import { takeAccountSignIn } from "./oauth-return";

export type AccountSession = {
	signedIn: boolean;
	signOut: () => Promise<void>;
	/** May open the manager console. */
	canManage: boolean;
};

type AccountRootProps = FeedbackRootProps & {
	page: Page | null;
	onSession: (session: AccountSession) => void;
	onBooking: (data: BookingData) => void;
	onThemeToggle: () => void;
};

// Loaded lazily by App, so the ClassKit SDK and Supabase stay out of the public bundle.
export default function AccountRoot(props: AccountRootProps) {
	return (
		<ProductProvider client={classKit}>
			<AccountLayer {...props} />
		</ProductProvider>
	);
}

function AccountLayer({ page, onSession, onBooking, onThemeToggle, ...feedback }: AccountRootProps) {
	const { client, session, productUser, capabilities, loading, sessionErrorCode, signOut } = useProductContext();
	const signedIn = !!session && !sessionErrorCode;
	const canManage = signedIn && !loading && !!capabilities.dashboard.can_enter;

	useEffect(() => {
		// ClassKit ended the session: ask for a new sign-in. A reset link is already the way back in, and the console asks in place.
		const at = readPage(window.location.hash);
		if (sessionErrorCode === "session_revoked" && at !== "reset" && !isManagerPage(at)) openPage("auth");
	}, [sessionErrorCode]);

	useEffect(() => {
		if (loading) return;
		onSession({ signedIn, signOut, canManage });
		const returnTo = signedIn ? takeAccountSignIn() : null;
		if (returnTo) openPage(returnTo);
	}, [loading, signedIn, signOut, canManage, onSession]);

	const booking = useBookingData();
	useEffect(() => { onBooking(booking); }, [booking, onBooking]);
	const active = !loading && signedIn && productUser?.status === "active";
	useEffect(() => {
		// The tick at sign-up is recorded as soon as the account is active, whichever page shows.
		if (active && client) void recordSignUpTerms(client);
	}, [active, client]);

	return (
		<BookingContext.Provider value={booking}>
			{!isManagerPage(page) && <FeedbackLayer {...feedback} />}
			{isManagerPage(page) ? (
				<ManagerGate page={page} theme={feedback.theme} onThemeToggle={onThemeToggle} />
			) : (
				page && !isPublicPage(page) && <AccountPage key={page} page={page} />
			)}
		</BookingContext.Provider>
	);
}
