// The tick at sign-up comes before there is an account to record it on, and Google leaves the page in between.
import type { ClassKitClient } from "@class-kit/react";

const pendingKey = "eden-website-signup-terms";

type PendingTerms = { version: number; locale: string };

let recording: Promise<void> = Promise.resolve();

export function holdSignUpTerms(terms: PendingTerms) {
	sessionStorage.setItem(pendingKey, JSON.stringify(terms));
}

export function dropSignUpTerms() {
	sessionStorage.removeItem(pendingKey);
}

/** Records the held tick once; later callers wait for the same write. A failed write leaves the person to accept again. */
export function recordSignUpTerms(client: ClassKitClient) {
	const held = sessionStorage.getItem(pendingKey);
	if (!held) return recording;
	dropSignUpTerms();
	const { version, locale } = JSON.parse(held) as PendingTerms;
	recording = client.productDocuments.accept("terms", { locale, fallbackLocale: locale, version, context: "signup" }).then(
		() => {},
		() => {},
	);
	return recording;
}
