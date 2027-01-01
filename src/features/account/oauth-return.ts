// Google's return replaces the address's hash, so the tab remembers which page to come back to.
import { pageHref, readPage, type Page } from "@/lib/page";

const returnKey = "eden-website-account-sign-in";

export function rememberAccountSignIn(returnTo: Page) {
	sessionStorage.setItem(returnKey, returnTo);
}

export function peekAccountSignIn(): Page | null {
	const pending = sessionStorage.getItem(returnKey) as Page | null;
	return pending && readPage(pageHref(pending));
}

export function takeAccountSignIn(): Page | null {
	const pending = peekAccountSignIn();
	sessionStorage.removeItem(returnKey);
	return pending;
}
