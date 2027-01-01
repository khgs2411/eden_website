import type { ClassKitClient } from "@class-kit/react";
import type { Session } from "@supabase/supabase-js";
import { feedbackAuthStorageKey } from "../../src/features/feedback/activation";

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
		calls: [] as string[],
	};
	const state = structuredClone(defaults);

	function setSession(session: Session | null) {
		state.session = session;
		for (const listener of listeners) void listener(session ? "SIGNED_IN" : "SIGNED_OUT", session);
	}

	const product: Pick<ClassKitClient["product"], "getContext"> = {
		async getContext() {
			if (state.revoked && state.session) return { data: null, error: { code: "session_revoked", message: "Session revoked" } };
			const context = {
				product: { product_key: "eden", name: "Eden", auth_redirects: [], ...state.product },
				product_user: state.session ? { role: "customer", status: "active" } : null,
				product_access: null,
				capabilities: { permissions: [], dashboard: {} },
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
	const auth: Pick<ClassKitClient["auth"], "signIn" | "signUp" | "signInWithGoogle" | "signOut"> = {
		signIn: (email) => enter(`signIn ${email}`),
		signUp: (email) => enter(`signUp ${email}`),
		signInWithGoogle: () => enter("google"),
		async signOut() {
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

	return Object.assign(state, {
		client: { authStorageKey: feedbackAuthStorageKey, productKey: "eden", product, auth, supabase: { auth: supabaseAuth } } as unknown as ClassKitClient,
		setSession,
		reset() {
			Object.assign(state, structuredClone(defaults));
		},
	});
}

export function fakeSession(id = "dancer-1") {
	return { access_token: "token", user: { id, email: "dancer@example.com" } } as unknown as Session;
}
