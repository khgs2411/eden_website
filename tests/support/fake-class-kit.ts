import type {
	ClassKitClient,
	ClassSummary,
	CustomerRegistration,
	ProductDocument,
	ProductDocumentAcceptance,
	ProductProfileResponse,
	ProductProfileUpdateResult,
	ProductChangeRequest,
} from "@class-kit/react";
import type { Session } from "@supabase/supabase-js";
import type { Acceptance } from "../../src/features/documents/use-acceptances";
import { feedbackAuthStorageKey } from "../../src/features/feedback/activation";
import { consoleDefaults, createFakeConsole } from "./fake-console";

type Context = Extract<Awaited<ReturnType<ClassKitClient["product"]["getContext"]>>, { error: null }>["data"];
type AuthListener = Parameters<ClassKitClient["supabase"]["auth"]["onAuthStateChange"]>[0];

/** The parts of ClassKit the pages use, typed by the SDK. `reset()` puts back a signed-out visitor of an open product. */
export function createFakeClassKit() {
	const listeners = new Set<AuthListener>();
	const defaults = {
		session: null as Session | null,
		product: { auth_mode: "open" as "open" | "invite_only", email_password_enabled: true, google_oauth_enabled: true },
		/** What the next sign-in or sign-up answers with: an error message, or a thrown error. */
		failure: null as string | Error | null,
		revoked: false,
		/** What ClassKit lets this account do. */
		permissions: [] as string[],
		canEnter: false,
		/** The product context answers only once this settles. */
		contextHeld: null as Promise<void> | null,
		/** Google leaves the site before any session exists. */
		googleLeaves: false,
		/** The account's change requests, and the code the next call about them fails with. */
		changes: [] as ProductChangeRequest[],
		changesFail: null as string | null,
		...consoleDefaults,
		publicClasses: [] as ClassSummary[],
		bookingCalls: [] as string[],
		registrations: [] as CustomerRegistration[],
		bookingFailure: null as string | null,
		bookingFailureCode: "bad_request" as "bad_request" | "conflict" | "customer_inactive" | "internal_error",
		bookingLoadFails: false,
		calls: [] as string[],
		/** The token in the address bar when the page opens from the emailed link. */
		resetToken: null as string | null,
		resetRequests: [] as Parameters<ClassKitClient["auth"]["requestPasswordReset"]>[0][],
		resetAnswer: "sent" as Awaited<ReturnType<ClassKitClient["auth"]["requestPasswordReset"]>>["status"],
		completeAnswer: "password_reset" as Awaited<ReturnType<ClassKitClient["auth"]["completePasswordReset"]>>["status"],
		profile: { display_name: "Dana" as string | null, phone_number: null as string | null, metadata: {} as Record<string, unknown> },
		profileSaveFails: false,
		activeGrant: null as ProductProfileResponse["memberships"]["active_grant"],
		profileMemberships: [] as ProductProfileResponse["memberships"]["grants"],
		classTemplates: {} as Record<string, string>,
		cardClassesFail: false,
		cardClassesHeld: null as Promise<void> | null,
		/** The published version of each document by language; a missing one is unpublished. */
		documents: { terms: { he: 1, en: 1, ru: 1 }, health_declaration: { he: 1, en: 1, ru: 1 } } as Record<string, Record<string, number>>,
		acceptances: [] as { documentType: string; documentLocale: string; documentVersion: number; context: string }[],
	};
	const state = structuredClone(defaults);

	function setSession(session: Session | null) {
		state.session = session;
		for (const listener of listeners) void listener(session ? "SIGNED_IN" : "SIGNED_OUT", session);
	}

	const classes: Pick<ClassKitClient["classes"], "list" | "listMyRegistrations" | "register" | "cancelRegistration"> = {
		async list(options) {
			state.bookingCalls.push("classes.list");
			if (state.bookingLoadFails) return { data: null, error: { code: "internal_error", message: "Unavailable" } };
			if (options?.filters?.templateId) {
				await state.cardClassesHeld;
				if (state.cardClassesFail) return { data: null, error: { code: "internal_error", message: "Unavailable" } };
			}
			const range = options?.range;
			if (!range) throw new Error("Missing class range");
			return { data: { classes: state.publicClasses.filter((lesson) => lesson.startsAt >= range.start && lesson.startsAt < range.end && (!options?.filters?.templateId || state.classTemplates[lesson.id] === options.filters.templateId)) }, error: null };
		},
		async listMyRegistrations({ range }) {
			return { data: { registrations: state.registrations.filter((row) => row.class.startsAt >= range.start && row.class.startsAt < range.end) }, error: null };
		},
		async register(classId) {
			state.bookingCalls.push("classes.register " + classId);
			const lesson = state.publicClasses.find((item) => item.id === classId)!;
			if (state.bookingFailure) return { data: null, error: { code: state.bookingFailureCode, message: state.bookingFailure } };
			const status = lesson.registrationPolicy === "auto_approve" ? "approved" : "pending";
			const id = String(state.registrations.length + 1);
			state.registrations.push({ id, classId, status, createdAt: new Date().toISOString(), approvedAt: null, rejectedAt: null, cancelledAt: null, canCancel: true, class: { ...lesson, lifecycleStatus: "created", templateId: null } });
			return { data: { registration_id: id, status, stock_consumed: 0, registration: { id, class_id: classId, customer_id: "customer", user_id: state.session?.user.id ?? null, status } }, error: null };
		},
		async cancelRegistration(id) {
			if (state.bookingFailure) return { data: null, error: { code: state.bookingFailureCode, message: state.bookingFailure } };
			const row = state.registrations.find((item) => item.id === id)!;
			row.status = "cancelled";
			return { data: { registration_id: id, status: "cancelled", stock_consumed: 0, registration: { id, class_id: row.classId, customer_id: "customer", user_id: state.session?.user.id ?? null, status: "cancelled" } }, error: null };
		},
	};
	const product: Pick<ClassKitClient["product"], "getContext"> = {
		async getContext() {
			await state.contextHeld;
			if (state.revoked && state.session) return { data: null, error: { code: "session_revoked", message: "Session revoked" } };
			const context = {
				product: { product_key: "eden", name: "Eden", auth_redirects: [], ...state.product },
				product_user: state.session ? { role: "customer", status: "active" } : null,
				product_access: null,
				capabilities: { permissions: state.permissions, dashboard: { can_enter: state.canEnter } },
			} as unknown as Context;
			return { data: context, error: null };
		},
	};
	async function enter(call: string) {
		state.calls.push(call);
		if (state.failure instanceof Error) throw state.failure;
		if (state.failure) return { error: state.failure };
		setSession(fakeSession());
		return { error: null };
	}
	const auth: Pick<
		ClassKitClient["auth"],
		"signIn" | "signUp" | "signInWithGoogle" | "signOut" | "requestPasswordReset" | "completePasswordReset" | "takePasswordResetToken"
	> = {
		signIn: (email) => enter(`signIn ${email}`),
		signUp: (email) => enter(`signUp ${email}`),
		signInWithGoogle: async () => (state.googleLeaves ? { error: null } : enter("google")),
		async requestPasswordReset(input) {
			state.resetRequests.push(input);
			return { status: state.resetAnswer };
		},
		async completePasswordReset() {
			state.calls.push("completePasswordReset");
			return { status: state.completeAnswer };
		},
		takePasswordResetToken() {
			const token = state.resetToken;
			state.resetToken = null;
			return token;
		},
		async signOut() {
			state.calls.push("signOut");
			setSession(null);
			return { error: null };
		},
	};
	const supabaseAuth = {
		async getSession() {
			return { data: { session: state.session }, error: null };
		},
		onAuthStateChange(listener: AuthListener) {
			listeners.add(listener);
			return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
		},
	};

	const productDocuments: Pick<ClassKitClient["productDocuments"], "get" | "accept" | "listMyAcceptances"> = {
		async get(type, options) {
			const locale = options?.locale ?? "en";
			const version = state.documents[type]?.[locale];
			if (!version) return { data: null, error: { code: "not_found", message: "Not found" } };
			const document = {
				document_type: type,
				locale,
				version,
				title: type === "terms" ? "Terms of use" : "Health declaration",
				content_markdown: `Text of ${type} ${version}`,
			};
			return { data: { document: document as unknown as ProductDocument }, error: null };
		},
		async accept(type, input) {
			state.acceptances.unshift({ documentType: type, documentLocale: input!.locale!, documentVersion: input!.version!, context: input!.context! });
			return { data: { acceptance: {} as ProductDocumentAcceptance }, error: null };
		},
		async listMyAcceptances() {
			return { data: { acceptances: [...state.acceptances] as unknown as Acceptance[] }, error: null };
		},
	};

	const profile: Pick<ClassKitClient["profile"], "get" | "update"> = {
		async get() {
			return { data: { user: structuredClone(state.profile), memberships: { active_grant: structuredClone(state.activeGrant), grants: structuredClone(state.profileMemberships), has_active_membership: !!state.activeGrant } } as unknown as ProductProfileResponse, error: null };
		},
		async update(input) {
			if (state.profileSaveFails) return { data: null, error: { code: "internal_error", message: "boom" } };
			state.profile = {
				display_name: input.displayName!,
				phone_number: input.phoneNumber ?? null,
				metadata: { ...state.profile.metadata, ...input.metadata },
			};
			return { data: {} as ProductProfileUpdateResult, error: null };
		},
	};

	function refuse() {
		// ClassKit's own message, which no page may show.
		if (state.changesFail) throw Object.assign(new Error("ClassKit internal detail"), { code: state.changesFail });
	}
	const changeRequests: Pick<ClassKitClient["management"]["changeRequests"], "list" | "create" | "update" | "delete"> = {
		async list() {
			refuse();
			return { requests: [...state.changes] };
		},
		async create(input) {
			refuse();
			const request = changeRequest({ id: `request-${state.changes.length + 1}`, ...input });
			state.changes.push(request);
			return { request };
		},
		async update({ requestId, ...input }) {
			refuse();
			const at = state.changes.findIndex((request) => request.id === requestId);
			const request = { ...state.changes[at]!, ...input } as ProductChangeRequest;
			state.changes[at] = request;
			return { request };
		},
		async delete(requestId) {
			refuse();
			state.changes = state.changes.filter((request) => request.id !== requestId);
			return { deleted: true, thread_id: requestId };
		},
	};

	return Object.assign(state, {
		client: {
			authStorageKey: feedbackAuthStorageKey,
			productKey: "eden",
			classes,
			product,
			profile,
			productDocuments,
			auth,
			management: { changeRequests, ...createFakeConsole(state) },
			supabase: { auth: supabaseAuth },
		} as unknown as ClassKitClient,
		setSession,
		reset() {
			Object.assign(state, structuredClone(defaults));
		},
	});
}

export function changeRequest(fields: Partial<ProductChangeRequest> & { id: string }) {
	return {
		thread_id: fields.id,
		type: "feature_request",
		status: "open",
		title: "A request",
		description: "A request",
		context: {},
		created_at: "2026-12-01T10:00:00Z",
		attachments: [],
		revisions: [],
		...fields,
	} as ProductChangeRequest;
}

export function fakeSession(id = "dancer-1") {
	return { access_token: "token", user: { id, email: "dancer@example.com" } } as unknown as Session;
}
