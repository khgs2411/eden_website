// The site's page addresses. Kept free of ClassKit imports: the public site reads it before any account code loads.
import { useSyncExternalStore } from "react";

/** Pages that need no account code, so they show before ClassKit loads. */
const publicPages = ["pricing"] as const;
const accountPages = ["lessons", "auth", "forgot", "reset", "profile", "terms", "health"] as const;
/** The console's screens; "manage" alone opens the first one. */
const managerPages = ["manage", "manage/classes", "manage/templates", "manage/documents", "manage/settings", "manage/changes", "manage/customers", "manage/requests", "manage/cards", "manage/team"] as const;

export type AccountPageName = (typeof accountPages)[number];
export type ManagerPage = (typeof managerPages)[number];
export type PublicPage = (typeof publicPages)[number];
export type Page = PublicPage | AccountPageName | ManagerPage;

/** The console's address before it had pages, still bookmarked. */
export const oldManageHash = "#manage";

export function pageHref(page: Page) {
	return `#/${page}`;
}

/** An unknown address is not a page, so the home page shows. */
export function readPage(hash: string): Page | null {
	if (hash.startsWith("#/manage/customers?customer=")) return "manage/customers";
	if (hash === oldManageHash) return "manage";
	return [...publicPages, ...accountPages, ...managerPages].find((page) => hash === pageHref(page)) ?? null;
}

export function isManagerPage(page: Page | null): page is ManagerPage {
	return managerPages.some((managerPage) => managerPage === page);
}

export function isPublicPage(page: Page | null): page is PublicPage {
	return publicPages.some((publicPage) => publicPage === page);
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

// What asks before an address change, while something unsaved is on screen.
let guard: { confirm: () => boolean; hash: string } | null = null;

// Registered before any subscriber, so a refused change never reaches the page.
window.addEventListener("hashchange", (event) => {
	if (!guard || window.location.hash === guard.hash) return;
	if (guard.confirm()) {
		guard = null;
		return;
	}
	event.stopImmediatePropagation();
	window.history.replaceState(null, "", guard.hash || window.location.pathname + window.location.search);
});

/** Asks `confirm` before another address is shown or the tab closed. Returns how to stop asking. */
export function guardLeaving(confirm: () => boolean) {
	const mine = { confirm, hash: window.location.hash };
	guard = mine;
	const warn = (event: BeforeUnloadEvent) => event.preventDefault();
	window.addEventListener("beforeunload", warn);
	return () => {
		if (guard === mine) guard = null;
		window.removeEventListener("beforeunload", warn);
	};
}

/** Whether what is on screen may be left, for a change the address doesn't show. */
export const mayLeave = () => !guard || guard.confirm();
