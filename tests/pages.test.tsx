import { expect, test } from "bun:test";
import { act } from "react";
import { dom } from "./support/dom";
import { fake, go, heading, host, loads, open, settle, setupSite } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();

const accountButton = () => host.querySelector('a[aria-label="Account"]')?.getAttribute("href");

test("the home page renders its content while booking data loads", async () => {
	await open("#lessons");
	expect(host.querySelector("#lessons")).not.toBeNull();
	expect(host.querySelector("#timetable")).not.toBeNull();
});

test("each address opens its page, and an unknown one shows home", async () => {
	await open("#/auth");
	const headings = { auth: "Sign in", forgot: "Forgot your password?", reset: "Choose a new password", profile: "You're not signed in yet", terms: "Terms of use", health: "Health declaration" };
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
	expect(loads.scrolledTo).toEqual(["lessons"]);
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
	rememberAccountSignIn("profile");
	fake.acceptances.push({ documentType: "terms", documentLocale: "en", documentVersion: 1, context: "signup" });
	// Supabase has taken its tokens out of the address by the time the session is known.
	fake.setSession(fakeSession());
	dom.localStorage.setItem(fake.client.authStorageKey, "{}");
	await open("");
	expect(heading()).toBe("Hi, Dana");
});
