import { beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { dom } from "./support/dom";
import { changeRequest, fakeSession } from "./support/fake-class-kit";
import { fake, host, open, press, settle, setupSite, submit, text, type } from "./support/app";

setupSite();
// A first, cold load of these lazy chunks can outlast settle().
beforeAll(async () => {
	await import("../src/features/account/account-root");
	await import("../src/features/manager/console");
});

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

	// A screen this account has no permission for is not offered, even by its own address.
	fake.permissions = [];
	await open("#/manage/changes");
	expect(consoleMenu()?.textContent).not.toContain("Site changes");
	expect(host.querySelector("h1")).toBeNull();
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

	await act(async () => fake.setSession(null));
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

async function write(value: string) {
	const field = host.querySelector("textarea")!;
	Object.getOwnPropertyDescriptor(dom.HTMLTextAreaElement.prototype, "value")!.set!.call(field, value);
	await act(async () => {
		field.dispatchEvent(new dom.Event("input", { bubbles: true }) as unknown as Event);
	});
}
async function openChanges() {
	asManager();
	fake.session = fakeSession();
	await open("#/manage");
}

test("change requests are listed, written and edited in the console", async () => {
	await openChanges();
	expect(text()).toContain("No requests yet");
	await press("New request");
	await write("A bigger timetable");
	await submit();
	expect(fake.changes.map((request) => request.description)).toEqual(["A bigger timetable"]);
	await press("Close");
	await press("A bigger timetable");
	await press("Edit");
	await write("A smaller timetable");
	await submit();
	await press("Close");
	expect(fake.changes.map((request) => request.description)).toEqual(["A smaller timetable"]);
	expect(host.querySelector("h2")?.textContent).toBe("A smaller timetable");
});

test("a failed load or delete says so in the console's words and can be tried again; a delete is confirmed first", async () => {
	fake.changes = [changeRequest({ id: "request-1", title: "Old video" })];
	fake.changesFail = "internal_error";
	await openChanges();
	expect(text()).toContain("couldn't load");
	expect(text()).not.toContain("internal detail");
	fake.changesFail = null;
	await press("Try again");
	await press("Old video");
	await press("Delete");
	expect(fake.changes).toHaveLength(1);
	fake.changesFail = "forbidden";
	await press("Delete");
	expect(host.querySelector("dialog")?.textContent).toContain("isn't allowed");
	expect(fake.changes).toHaveLength(1);
	fake.changesFail = null;
	await press("Delete");
	expect(fake.changes).toHaveLength(0);
	expect(text()).toContain("Request deleted");
	expect(text()).toContain("No requests yet");
});

test("going back from a detail returns to the row that opened it", async () => {
	fake.changes = [changeRequest({ id: "request-1", title: "A bigger timetable" })];
	await openChanges();
	const row = Array.from(host.querySelectorAll("button")).find((button) => button.textContent === "A bigger timetable")!;
	row.focus();
	await press("A bigger timetable");
	await press("Back to the list");
	expect(document.activeElement?.textContent).toBe("A bigger timetable");
});
