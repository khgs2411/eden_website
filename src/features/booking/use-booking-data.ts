import { useCallback, useEffect, useMemo, useState } from "react";
import { useProductContext, type ClassSummary, type CustomerRegistration } from "@class-kit/react";
import { addDays, fromIsrael, toIsrael } from "@/lib/israel-time";
import { openPage } from "@/lib/page";
import { rememberAccountSignIn } from "@/features/account/oauth-return";
import { recordSignUpTerms } from "@/features/documents/pending-terms";
import type { BookingData, CardState } from "./booking-context";

type Snapshot = Pick<BookingData, "kind" | "classes" | "registrations"> & { owner?: string };
const LOADING_CARD: CardState = { kind: "loading" };
const EMPTY: Snapshot = { kind: "loading", classes: [], registrations: [] };

function refusal(error: { code?: string; message?: string }) {
	if (error.code === "conflict") return "already";
	if (error.code === "customer_inactive") return "inactive";
	if (error.message?.includes("class_capacity_full")) return "full";
	if (error.message?.includes("class_not_registerable")) return "closed";
	if (error.message?.includes("Cancellation is closed")) return "cancelClosed";
	return "failed";
}

export function useBookingData(): BookingData {
	const { client, session, loading, sessionErrorCode } = useProductContext();
	const userId = session?.user.id;
	const signedIn = !!session && !sessionErrorCode;
	const [snapshot, setSnapshot] = useState<Snapshot>(EMPTY);
	const [cardSnapshot, setCardSnapshot] = useState<{ owner: string | undefined; attempt: number; card: CardState } | null>(null);
	const [notice, setNotice] = useState<{ userId?: string; text: string } | null>(null);
	const dismissMessage = useCallback(() => setNotice(null), []);
	const [attempt, setAttempt] = useState(0);
	const reload = useCallback(() => setAttempt((value) => value + 1), []);
	useEffect(() => {
		if (!client || loading) return;
		let current = true;
		const now = new Date(Date.now());
		const range = { start: now.toISOString(), end: fromIsrael(addDays(toIsrael(now).date, 13 * 7), toIsrael(now).time) };
		async function load() {
			const [classes, registrations] = await Promise.all([
				client!.classes.list({ range, fields: ["category", "customData", "cancellationCutoff", "registeredUsersCount"] }),
				signedIn ? client!.classes.listMyRegistrations({ range }) : null,
			]);
			if (classes.error || registrations?.error) throw new Error("Could not load classes");
			if (current) setSnapshot({ kind: "loaded", owner: signedIn ? userId : undefined, classes: classes.data.classes.sort((a, b) => a.startsAt.localeCompare(b.startsAt)), registrations: registrations?.data.registrations ?? [] });
		}
		async function loadCard(): Promise<CardState> {
			const profile = await client!.profile.get();
			if (profile.error) return { kind: "failed" };
			const grant = profile.data.memberships.active_grant;
			if (!grant || grant.type.template_id === null) return { kind: "loaded", grant, classIds: [], classNames: [] };
			const covered = await client!.classes.list({ range, filters: { templateId: grant.type.template_id } });
			if (covered.error) return { kind: "failed" };
			return { kind: "loaded", grant, classIds: covered.data.classes.map((lesson) => lesson.id), classNames: [...new Set(covered.data.classes.map((lesson) => lesson.name))] };
		}
		if (signedIn) void loadCard().catch((): CardState => ({ kind: "failed" })).then((card) => {
			if (current) setCardSnapshot({ owner: userId, attempt, card });
		});
		void load().catch(() => current && setSnapshot((previous) => previous.kind === "loaded" ? previous : { ...EMPTY, kind: "failed" }));
		return () => { current = false; };
	}, [client, loading, signedIn, userId, attempt]);
	useEffect(() => {
		const visible = () => { if (document.visibilityState === "visible") reload(); };
		document.addEventListener("visibilitychange", visible);
		return () => document.removeEventListener("visibilitychange", visible);
	}, [reload]);

	const register = useCallback(async (lesson: ClassSummary) => {
		if (!signedIn) {
			rememberAccountSignIn("lessons");
			openPage("auth");
			return "";
		}
		try {
			await recordSignUpTerms(client!);
			const [profile, terms] = await Promise.all([client!.profile.get(), client!.productDocuments.listMyAcceptances()]);
			if (profile.error || terms.error) return "failed";
			if (!profile.data.user.display_name?.trim() || !terms.data.acceptances.some((row) => row.documentType === "terms")) {
				openPage("profile");
				return "";
			}
			const result = await client!.classes.register(lesson.id);
			return result.error ? refusal(result.error) : result.data.status === "approved" ? "approved" : "pending";
		} catch {
			return "failed";
		} finally {
			reload();
		}
	}, [client, signedIn, reload]);
	const cancel = useCallback(async (registration: CustomerRegistration) => {
		try {
			const result = await client!.classes.cancelRegistration(registration.id);
			return result.error ? refusal(result.error) : "cancelled";
		} catch {
			return "failed";
		} finally {
			reload();
		}
	}, [client, reload]);
	const registerWithMessage = useCallback(async (lesson: ClassSummary) => {
		const result = await register(lesson);
		setNotice({ userId, text: result });
		return result;
	}, [register, userId]);
	const cancelWithMessage = useCallback(async (registration: CustomerRegistration) => {
		const result = await cancel(registration);
		setNotice({ userId, text: result });
		return result;
	}, [cancel, userId]);
	const card = signedIn && cardSnapshot?.owner === userId && cardSnapshot?.attempt === attempt ? cardSnapshot.card : LOADING_CARD;
	return useMemo(() => ({ ...snapshot, card, registrations: signedIn && snapshot.owner === userId ? snapshot.registrations : [], signedIn, message: notice?.userId === userId ? notice?.text ?? "" : "", dismissMessage, reload, register: registerWithMessage, cancel: cancelWithMessage }), [snapshot, card, signedIn, userId, notice, dismissMessage, reload, registerWithMessage, cancelWithMessage]);
}
