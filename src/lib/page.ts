// The site's page addresses. Kept free of ClassKit imports: the public site reads it before any account code loads.
import { useSyncExternalStore } from "react";

const pages = ["auth", "forgot", "reset", "profile", "terms", "health"] as const;

export type Page = (typeof pages)[number];

export function pageHref(page: Page) {
	return `#/${page}`;
}

/** An unknown address is not a page, so the home page shows. */
export function readPage(hash: string): Page | null {
	return pages.find((page) => hash === pageHref(page)) ?? null;
}

export function usePage() {
	return useSyncExternalStore(subscribe, () => readPage(window.location.hash));
}

export function openPage(page: Page) {
	window.location.replace(pageHref(page));
}

function subscribe(onChange: () => void) {
	window.addEventListener("hashchange", onChange);
	return () => window.removeEventListener("hashchange", onChange);
}
