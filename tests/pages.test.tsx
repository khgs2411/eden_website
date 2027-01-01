import { afterEach, beforeAll, expect, mock, test } from "bun:test";
import { act } from "react";
import type { Root } from "react-dom/client";
import { dom } from "./support/dom";
import { createFakeClassKit, fakeSession } from "./support/fake-class-kit";

const fake = createFakeClassKit();
let classKitLoads = 0;
mock.module("../src/lib/class-kit", () => {
	classKitLoads += 1;
	return { classKit: fake.client };
});
let scrolledTo: string[] = [];
dom.HTMLElement.prototype.scrollIntoView = function () {
	scrolledTo.push(this.id);
};
Object.assign(dom, { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });

const { createRoot } = await import("react-dom/client");
const { default: App } = await import("../src/App");
const { default: i18n } = await import("../src/i18n");
let root: Root;
let host: HTMLElement;

beforeAll(async () => {
	await i18n.changeLanguage("en");
});
afterEach(async () => {
	await act(async () => root.unmount());
	dom.document.body.innerHTML = "";
	dom.localStorage.clear();
	dom.sessionStorage.clear();
	dom.location.hash = "";
	fake.reset();
	scrolledTo = [];
});

async function settle() {
	await act(async () => new Promise((resolve) => setTimeout(resolve, 10)));
}
async function open(hash: string) {
	dom.location.hash = hash;
	host = document.createElement("div");
	document.body.append(host);
	root = createRoot(host);
	await act(async () => root.render(<App />));
	await settle();
}
async function go(hash: string) {
	await act(async () => {
		dom.location.hash = hash;
	});
	await settle();
}
const heading = () => host.querySelector("h1")?.textContent;
const accountButton = () => host.querySelector('a[aria-label="Account"]')?.getAttribute("href");

test("a visitor who opens no account page loads no ClassKit code", async () => {
	await open("#lessons");
	expect(host.querySelector("#lessons")).not.toBeNull();
	expect(classKitLoads).toBe(0);
});

test("each address opens its page, and an unknown one shows home", async () => {
	await open("#/auth");
	const headings = { auth: "Sign in", forgot: "Forgot your password?", reset: "Choose a new password", profile: "Personal area", terms: "Terms of use", health: "Health declaration" };
	for (const [page, title] of Object.entries(headings)) {
		await go(`#/${page}`);
		expect(heading()).toBe(title);
		expect(document.activeElement?.textContent).toBe(title);
		expect(host.querySelector("#lessons")).toBeNull();
	}
	await go("#/nothing");
	expect(host.querySelector("#lessons")).not.toBeNull();
});

test("a section link on a page scrolls to its section", async () => {
	await open("#/terms");
	await go("#lessons");
	expect(scrolledTo).toEqual(["lessons"]);
});

test("the header and menu follow the session", async () => {
	await open("#/profile");
	const menuText = async () => {
		await act(async () => (host.querySelector('button[aria-label="Toggle menu"]') as HTMLButtonElement).click());
		return host.querySelector("aside")!.textContent;
	};
	expect(accountButton()).toBe("#/auth");
	const signedOut = await menuText();
	expect(signedOut).toContain("Sign in / sign up");
	expect(signedOut).not.toContain("Sign out");
	await act(async () => fake.setSession(fakeSession()));
	await settle();
	expect(accountButton()).toBe("#/profile");
	expect(host.querySelector("aside")!.textContent).toContain("Personal area");
	await act(async () => Array.from(host.querySelectorAll("button")).find((button) => button.textContent === "Sign out")!.click());
	await settle();
	expect(accountButton()).toBe("#/auth");
});

test("a sign-in started on an account page returns to the personal area", async () => {
	const { rememberAccountSignIn } = await import("../src/features/account/oauth-return");
	rememberAccountSignIn();
	// Supabase has taken its tokens out of the address by the time the session is known.
	fake.setSession(fakeSession());
	dom.localStorage.setItem(fake.client.authStorageKey, "{}");
	await open("");
	expect(heading()).toBe("Personal area");
});
