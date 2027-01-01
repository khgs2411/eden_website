import { expect, test } from "bun:test";
import { dom } from "./support/dom";
import { fakeSession } from "./support/fake-class-kit";
import { fake, host, open, press, settle, setupSite, submit, text, type } from "./support/app";

setupSite();

function asManager() {
	fake.permissions = ["product_change_requests.manage"];
	fake.canEnter = true;
}
const consoleMenu = () => host.querySelector('nav[aria-label="Console screens"]');
async function menuLink() {
	await press("Toggle menu");
	return host.querySelector('a[href="#/manage"]');
}

test("the console opens for a manager only; anyone else signs in or is told there is no access", async () => {
	await open("#/manage");
	expect(host.querySelector('input[name="password"]')).not.toBeNull();
	expect(consoleMenu()).toBeNull();

	fake.session = fakeSession();
	await open("#/manage");
	expect(text()).toContain("This account has no access to managing the site.");
	expect(host.querySelector('a[href="#home"]')).not.toBeNull();
	expect(consoleMenu()).toBeNull();

	asManager();
	await open("#/manage/changes");
	expect(consoleMenu()).not.toBeNull();
	expect(host.querySelector("header")).toBeNull();
});

test("a manager whose access is still being read sees loading, not a refusal", async () => {
	asManager();
	fake.session = fakeSession();
	const held = Promise.withResolvers<void>();
	fake.contextHeld = held.promise;
	await open("#/manage");
	expect(text()).toContain("Loading…");
	expect(text()).not.toContain("no access");
	held.resolve();
	await settle();
	expect(consoleMenu()).not.toBeNull();
});

test("the console's old address opens it", async () => {
	asManager();
	fake.session = fakeSession();
	await open("#manage");
	expect(dom.location.hash).toBe("#/manage");
	expect(consoleMenu()).not.toBeNull();
});

test("a sign-in that started on the console ends there, by email and through Google", async () => {
	asManager();
	await open("#/manage");
	await type("email", "eden@example.com");
	await type("password", "long-enough");
	await submit();
	expect(dom.location.hash).toBe("#/manage");
	expect(consoleMenu()).not.toBeNull();

	fake.setSession(null);
	fake.googleLeaves = true;
	await open("#/manage");
	await press("Continue with Google");
	// Google sends the browser back to the site's root with a session, which the tab finds saved.
	fake.session = fakeSession();
	dom.localStorage.setItem(fake.client.authStorageKey, "{}");
	await open("");
	expect(dom.location.hash).toBe("#/manage");
	expect(consoleMenu()).not.toBeNull();
});

test("only a manager's site menu links to the console", async () => {
	fake.session = fakeSession();
	await open("#/profile");
	expect(await menuLink()).toBeNull();
	asManager();
	await open("#/profile");
	expect((await menuLink())?.textContent).toBe("Manage");
});
