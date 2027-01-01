import type { ClassKitClient } from "@class-kit/react";
import type { Session } from "@supabase/supabase-js";
import { feedbackAuthStorageKey } from "../../src/features/feedback/activation";

type Context = Extract<Awaited<ReturnType<ClassKitClient["product"]["getContext"]>>, { error: null }>["data"];
type AuthListener = Parameters<ClassKitClient["supabase"]["auth"]["onAuthStateChange"]>[0];

/** The parts of ClassKit the pages use, typed by the SDK. `reset()` puts back a signed-out visitor of an open product. */
export function createFakeClassKit() {
	const listeners = new Set<AuthListener>();
	const state = { session: null as Session | null };

	function setSession(session: Session | null) {
		state.session = session;
		for (const listener of listeners) void listener(session ? "SIGNED_IN" : "SIGNED_OUT", session);
	}

	const product: Pick<ClassKitClient["product"], "getContext"> = {
		async getContext() {
			const context = {
				product: { product_key: "eden", name: "Eden", auth_mode: "open", email_password_enabled: true, google_oauth_enabled: true, auth_redirects: [] },
				product_user: state.session ? { role: "customer", status: "active" } : null,
				product_access: null,
				capabilities: { permissions: [], dashboard: {} },
			} as unknown as Context;
			return { data: context, error: null };
		},
	};
	const auth: Pick<ClassKitClient["auth"], "signOut"> = {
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

	return {
		client: { authStorageKey: feedbackAuthStorageKey, productKey: "eden", product, auth, supabase: { auth: supabaseAuth } } as unknown as ClassKitClient,
		setSession,
		reset() {
			state.session = null;
		},
	};
}

export function fakeSession(id = "dancer-1") {
	return { access_token: "token", user: { id, email: "dancer@example.com" } } as unknown as Session;
}
