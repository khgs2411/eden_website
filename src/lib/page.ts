// The site's page addresses. Kept free of ClassKit imports: the public site reads it before any account code loads.
import { useSyncExternalStore } from "react";

const accountPages = ["auth", "forgot", "reset", "profile", "terms", "health"] as const;
/** The console's screens; "manage" alone opens the first one. */
const managerPages = ["manage", "manage/classes", "manage/templates", "manage/changes"] as const;

export type AccountPageName = (typeof accountPages)[number];
export type ManagerPage = (typeof managerPages)[number];
export type Page = AccountPageName | ManagerPage;

/** The console's address before it had pages, still bookmarked. */
export const oldManageHash = "#manage";

export function pageHref(page: Page) {
	return `#/${page}`;
}

/** An unknown address is not a page, so the home page shows. */
export function readPage(hash: string): Page | null {
	if (hash === oldManageHash) return "manage";
	return [...accountPages, ...managerPages].find((page) => hash === pageHref(page)) ?? null;
}

export function isManagerPage(page: Page | null): page is ManagerPage {
	return managerPages.some((managerPage) => managerPage === page);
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
