import { beforeAll, expect, test } from "bun:test";
import type { ClassSummary } from "@class-kit/react";
import { fake, open, press, setupSite, text, host, settle } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();
beforeAll(async () => { await import("../src/features/account/account-root"); });

function lesson(overrides: Partial<ClassSummary> = {}): ClassSummary {
	const startsAt = new Date(Date.now() + 86_400_000).toISOString();
	return { id: "one", name: "Hip-Hop", startsAt, endsAt: new Date(Date.parse(startsAt) + 3_600_000).toISOString(), location: "Studio", locationSnapshot: null, capacity: 8, registrationPolicy: "approval_required", temporalStatus: "upcoming", registrationOpen: true, canRegister: true, canCancelRegistration: false, registeredUsersCount: 0, category: "hip-hop", ...overrides };
}

test("the lessons page offers only available classes for booking", async () => {
	fake.publicClasses = [lesson(), lesson({ id: "full", name: "Full class", registeredUsersCount: 8 }), lesson({ id: "external", name: "External class", customData: { ticket_link: "https://example.com" } })];
	await open("#/lessons");
	expect(text()).toContain("Class full");
	expect(text()).toContain("Buy a ticket");
	await press("Sign in to register");
	expect(window.location.hash).toBe("#/auth");
});

test("a signed-in dancer registers and withdraws a pending request", async () => {
	fake.session = fakeSession();
	fake.acceptances.push({ documentType: "terms", documentLocale: "en", documentVersion: 1, context: "signup" });
	fake.publicClasses = [lesson()];
	await open("#/lessons");
	await press("Register");
	expect(text()).toContain("Pending approval");
	await press("Withdraw request");
	expect(text()).toContain("Registration cancelled");
});

 test("home shows real class data and keeps static cards on failure", async () => {
	fake.publicClasses = [lesson({ name: "Real class" })];
	await open("");
	await settle();
	expect(host.querySelector(".admit")?.textContent).toContain("Real class");
	expect(host.querySelector("#group-hipHop")?.textContent).toContain("Real class");
	fake.bookingLoadFails = true;
	await open("");
	await settle();
	expect(host.querySelector(".admit")?.textContent).toContain("Classes could not load");
	expect(host.querySelector("#group-hipHop")?.textContent).toContain("Open Hip");
});

test("registration requires a name and accepted terms, and a late refusal is shown", async () => {
	fake.session = fakeSession();
	fake.publicClasses = [lesson()];
	await open("#/lessons");
	await press("Register");
	expect(window.location.hash).toBe("#/profile");
	expect(fake.bookingCalls.some((call) => call.startsWith("classes.register"))).toBe(false);
	fake.acceptances.push({ documentType: "terms", documentLocale: "en", documentVersion: 1, context: "signup" });
	fake.bookingFailure = "class_capacity_full";
	await open("#/lessons");
	await press("Register");
	expect(text()).toContain("Class full");
});

function signedIn() {
	fake.session = fakeSession();
	fake.acceptances.push({ documentType: "terms", documentLocale: "en", documentVersion: 1, context: "signup" });
}
function registration(lesson: ClassSummary, status: import("@class-kit/react").CustomerRegistration["status"], overrides: Partial<import("@class-kit/react").CustomerRegistration> = {}): import("@class-kit/react").CustomerRegistration {
	return { id: lesson.id, classId: lesson.id, status, createdAt: "2026-01-01T00:00:00Z", approvedAt: null, rejectedAt: null, cancelledAt: null, canCancel: true, class: { ...lesson, lifecycleStatus: "created", templateId: null }, ...overrides };
}
const ticket = (name: string) => Array.from(host.querySelectorAll("article")).find((element) => element.querySelector("h3")?.textContent === name)!;
const actions = (element: HTMLElement) => Array.from(element.querySelectorAll("button, a")).filter((button) => !button.closest("dialog")).map((button) => button.textContent);

test("every class state shows its label and action in priority order", async () => {
	signedIn();
	const cases = [
		{ name: "External", fields: { registeredUsersCount: 8, customData: { ticket_link: "https://example.com" } }, status: "approved", label: "Buy a ticket", action: "Buy a ticket" },
		{ name: "Approved", fields: { registeredUsersCount: 8 }, status: "approved", label: "Registration approved", action: "Cancel registration" },
		{ name: "Pending", fields: { registeredUsersCount: 8 }, status: "pending", label: "Pending approval", action: "Withdraw request" },
		{ name: "Declined", fields: { registeredUsersCount: 8 }, status: "rejected", label: "Request declined", action: null },
		{ name: "Full", fields: { registeredUsersCount: 8, registrationOpen: false }, label: "Class full", action: null },
		{ name: "Closed", fields: { registrationOpen: false }, label: "Registration closed", action: null },
		{ name: "Open", fields: {}, label: "Register", action: "Register" },
	] as const;
	for (const item of cases) {
		const entry = lesson({ id: item.name, name: item.name, ...item.fields });
		fake.publicClasses.push(entry);
		if ("status" in item) fake.registrations.push(registration(entry, item.status));
	}
	await open("#/lessons");
	for (const item of cases) {
		const card = ticket(item.name);
		expect(card.textContent).toContain(item.label);
		expect(actions(card).filter((action) => action !== "Details")).toEqual(item.action ? [item.action] : []);
	}
});

test("the latest registration decides even when an older row was cancelled", async () => {
	signedIn();
	const entry = lesson({ name: "Rebooked" });
	fake.publicClasses = [entry];
	fake.registrations = [registration(entry, "cancelled", { id: "old" }), registration(entry, "approved", { id: "new", createdAt: "2026-01-02T00:00:00Z" })];
	await open("#/lessons");
	expect(actions(ticket("Rebooked"))).toContain("Cancel registration");
	await open("#/profile");
	expect(ticket("Rebooked")).toBeTruthy();
	expect(host.querySelectorAll("article")).toHaveLength(1);
});

test("the personal area shows Eden's cancelled class and omits the dancer's cancellation", async () => {
	signedIn();
	const eden = lesson({ id: "eden", name: "Eden cancelled" });
	const dancer = lesson({ id: "dancer", name: "Dancer cancelled" });
	fake.publicClasses = [dancer];
	fake.registrations = [registration(eden, "cancelled", { class: { ...eden, lifecycleStatus: "cancelled", templateId: null } }), registration(dancer, "cancelled")];
	await open("#/profile");
	expect(ticket("Eden cancelled")?.textContent).toContain("Class cancelled");
	expect(ticket("Dancer cancelled")).toBeUndefined();
});

test("a registration past the cutoff offers no cancellation", async () => {
	signedIn();
	const entries = [lesson({ id: "approved", name: "Approved cutoff" }), lesson({ id: "pending", name: "Pending cutoff" }), lesson({ id: "declined", name: "Declined cutoff" })];
	fake.publicClasses = entries;
	fake.registrations = entries.map((entry, index) => registration(entry, (["approved", "pending", "rejected"] as const)[index]!, { canCancel: false }));
	await open("#/lessons");
	for (const entry of entries) {
		expect(actions(ticket(entry.name))).toEqual(["Details"]);
		expect(ticket(entry.name).querySelector("dialog")?.textContent?.includes("Cancellation is closed.")).toBe(entry.id !== "declined");
	}
});

test("more lessons extends the visible window by four weeks", async () => {
	const days = [1, 29, 57, 85];
	fake.publicClasses = days.map((day) => lesson({ id: String(day), name: "Day " + day, startsAt: new Date(Date.now() + day * 86400000).toISOString() }));
	await open("#/lessons");
	for (let i = 0; i < days.length; i++) {
		expect(host.querySelectorAll("article")).toHaveLength(i + 1);
		if (i < days.length - 1) await press("More lessons");
	}
	expect(Array.from(host.querySelectorAll("button")).some((button) => button.textContent === "More lessons")).toBe(false);
});

test("a failed refresh keeps the previously loaded class", async () => {
	fake.publicClasses = [lesson({ name: "Still here" })];
	await open("#/lessons");
	fake.bookingLoadFails = true;
	const before = fake.bookingCalls.length;
	await import("react").then(({ act }) => act(async () => document.dispatchEvent(new Event("visibilitychange"))));
	await settle();
	expect(fake.bookingCalls.length).toBeGreaterThan(before);
	expect(ticket("Still here")).toBeTruthy();
});

test("each booking refusal shows the dancer its reason", async () => {
	signedIn();
	const entry = lesson();
	fake.publicClasses = [entry];
	const cases = [
		["bad_request", "class_capacity_full", "Class full"],
		["bad_request", "class_not_registerable", "Registration closed"],
		["conflict", "Conflict", "Already registered"],
		["customer_inactive", "Inactive", "Your account is inactive"],
		["internal_error", "Unavailable", "Something went wrong. Please try again."],
	] as const;
	for (const [code, message, label] of cases) {
		fake.bookingFailureCode = code;
		fake.bookingFailure = message;
		await open("#/lessons");
		await press("Register");
		expect(host.querySelector('[role="status"]')?.textContent).toBe(label);
	}
	fake.registrations = [registration(entry, "pending")];
	fake.bookingFailureCode = "bad_request";
	fake.bookingFailure = "Cancellation is closed for this class.";
	await open("#/lessons");
	await press("Withdraw request");
	expect(host.querySelector('[role="status"]')?.textContent).toBe("Cancellation is closed.");
});

test("class details show the rows and registration action appropriate to its state", async () => {
	signedIn();
	const entries = [
		lesson({ id: "external", name: "External", customData: { ticket_link: "https://example.com" } }),
		lesson({ id: "full", name: "Full", registeredUsersCount: 8 }),
		lesson({ id: "approved", name: "Approved" }),
		lesson({ id: "open", name: "Open" }),
	];
	fake.publicClasses = entries;
	fake.registrations = [registration(entries[2]!, "approved")];
	await open("#/lessons");
	const drawer = (name: string) => ticket(name).querySelector("dialog")!;
	expect(Array.from(drawer("External").querySelectorAll("dt")).map((node) => node.textContent)).toEqual(["Time", "Location"]);
	expect(drawer("Full").textContent).toContain("Class full");
	expect(drawer("Approved").textContent).toContain("Your place is reserved");
	expect(Array.from(drawer("Open").querySelectorAll("button")).map((node) => node.textContent)).toContain("Register");
});
