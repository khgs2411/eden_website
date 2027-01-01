import { beforeAll, expect, spyOn, test } from "bun:test";
import { act } from "react";
import type { ClassSummary, ProductProfileMembershipGrant } from "@class-kit/react";
import { fake, go, open, press, setupSite, text, host, settle } from "./support/app";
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
		expect(card.querySelector(".stamp")?.textContent ?? actions(card).find((action) => action === item.label)).toBe(item.label);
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
	const { act } = await import("react");
	await act(async () => ticket("Open").querySelector<HTMLButtonElement>("button[aria-expanded]")!.click());
	expect(drawer("Open").open).toBe(true);
	const register = Array.from(drawer("Open").querySelectorAll("button")).find((button) => button.textContent === "Register")!;
	await act(async () => register.click());
	await settle();
	expect(drawer("Open").open).toBe(false);
	expect(fake.bookingCalls).toContain("classes.register open");
});

test("from Friday the timetable includes Sunday and the hero prefers the next approved class", async () => {
	const clock = spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-01T10:00:00Z"));
	try {
		signedIn();
		const openSunday = lesson({ id: "sunday", name: "Sunday open", startsAt: "2027-01-03T10:00:00Z", endsAt: "2027-01-03T11:00:00Z" });
		const approved = lesson({ id: "approved", name: "Later approved", startsAt: "2027-01-04T10:00:00Z", endsAt: "2027-01-04T11:00:00Z" });
		fake.publicClasses = [approved, openSunday];
		fake.registrations = [registration(approved, "approved")];
		await open("");
		const timetable = host.querySelector("#timetable")!;
		expect(timetable.textContent).toContain("Sunday open");
		expect(host.querySelector(".admit")?.textContent).toContain("Later approved");
		expect(host.querySelector(".admit")?.textContent).not.toContain("Sunday open");
		await press("Next week");
		expect(timetable.textContent).toContain("No classes this week.");
		expect(timetable.textContent).not.toContain("No classes are open for registration yet");
		fake.registrations = [];
		await open("");
		expect(host.querySelector(".admit .admit-button")?.textContent).toBe("Register");
		fake.session = null;
		await open("");
		expect(host.querySelector(".admit .admit-button")?.textContent).toBe("Sign in to register");
		fake.publicClasses = [];
		await open("");
		expect(host.querySelector("#timetable")?.textContent).toContain("No classes are open for registration yet");
	} finally {
		clock.mockRestore();
	}
});

test("home lesson cards group by name and place and show sessions on the nearest date", async () => {
	const clock = spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-01T10:00:00Z"));
	try {
		fake.publicClasses = [
			lesson({ id: "one", name: "Open dance", location: "Studio A", startsAt: "2027-01-03T10:00:00Z", endsAt: "2027-01-03T11:00:00Z" }),
			lesson({ id: "two", name: "Open dance", location: "Studio A", startsAt: "2027-01-03T11:00:00Z", endsAt: "2027-01-03T12:00:00Z" }),
			lesson({ id: "later", name: "Open dance", location: "Studio A", startsAt: "2027-01-05T14:00:00Z", endsAt: "2027-01-05T15:00:00Z" }),
			lesson({ id: "place", name: "Open dance", location: "Studio B", startsAt: "2027-01-03T10:00:00Z", endsAt: "2027-01-03T11:00:00Z" }),
			lesson({ id: "name", name: "Other dance", location: "Studio A", startsAt: "2027-01-03T10:00:00Z", endsAt: "2027-01-03T11:00:00Z" }),
		];
		await open("");
		const cards = Array.from(host.querySelectorAll("#group-hipHop article"));
		expect(cards).toHaveLength(3);
		const group = cards.find((card) => card.textContent?.includes("Open dance") && card.textContent.includes("Studio A"))!;
		expect(group.textContent).toContain("12:00 – 13:00");
		expect(group.textContent).toContain("13:00 – 14:00");
		expect(group.textContent).not.toContain("16:00 – 17:00");
		expect(cards.some((card) => card.textContent?.includes("Studio B"))).toBe(true);
		expect(cards.some((card) => card.textContent?.includes("Other dance"))).toBe(true);
	} finally {
		clock.mockRestore();
	}
});

function studioCard(): ProductProfileMembershipGrant {
	return {
		id: "card", customer_id: "customer", user_id: "user", membership_type_id: "type",
		type: { id: "type", name: "Studio card", mode: "limited_stock", renewal: "none", template_id: "studio", default_stock: 12, default_duration_days: 60, status: "active" },
		mode: "limited_stock", valid_from: "2026-01-01", valid_until: "2099-01-01", total_stock: 12, remaining_stock: 5, status: "active", created_at: "2026-01-01", updated_at: "2026-01-01",
	};
}

test("the profile and hero use the usable card and only show the hero count for covered counted classes", async () => {
	signedIn();
	const grant = studioCard();
	fake.profileMemberships = [grant];
	fake.publicClasses = [lesson()];
	fake.classTemplates = { one: "studio" };
	await open("#/profile");
	expect(text()).toContain("No active card right now");
	fake.activeGrant = grant;
	await open("#/profile");
	expect(text()).toContain("Studio card");
	expect(host.querySelector('[role="img"][aria-label="7 of 12 used"]')).not.toBeNull();
	await open("");
	expect(text()).toContain("5 of 12 entries left");
	fake.classTemplates = { one: "other" };
	await open("");
	expect(text()).not.toContain("5 of 12 entries left");
	fake.activeGrant = { ...grant, total_stock: null, remaining_stock: null };
	await open("#/profile");
	expect(text()).toContain("Unlimited entries");
	expect(host.querySelector('[role="img"][aria-label="7 of 12 used"]')).toBeNull();
});

test("a card displays enough spots for corrected entries on both screens", async () => {
	signedIn();
	fake.activeGrant = { ...studioCard(), remaining_stock: 13 };
	fake.publicClasses = [lesson()];
	fake.classTemplates = { one: "studio" };
	await open("#/profile");
	expect(host.querySelector('[role="img"][aria-label="0 of 13 used"]')?.children.length).toBe(13);
	await go("#home");
	expect(text()).toContain("13 of 13 entries left");
	expect(host.querySelector('[role="img"][aria-label="0 of 13 used"]')?.children.length).toBe(13);
});

test("a failed card refresh leaves registrations visible and retry restores the card", async () => {
	signedIn();
	const entry = lesson();
	fake.publicClasses = [entry];
	fake.registrations = [registration(entry, "approved")];
	fake.activeGrant = studioCard();
	fake.classTemplates = { one: "studio" };
	await open("#/profile");
	expect(text()).toContain("Studio card");
	fake.cardClassesFail = true;
	await act(async () => document.dispatchEvent(new Event("visibilitychange")));
	expect(text()).toContain("Could not load your card.");
	expect(ticket(entry.name).textContent).toContain("Registration approved");
	fake.cardClassesFail = false;
	await press("Try again");
	expect(text()).toContain("Studio card");
	expect(ticket(entry.name).textContent).toContain("Registration approved");
});

test("cancelling a registration keeps the previous card on both screens until its refreshed count arrives", async () => {
	signedIn();
	const entry = lesson();
	fake.publicClasses = [entry];
	fake.registrations = [registration(entry, "approved")];
	fake.activeGrant = studioCard();
	fake.classTemplates = { one: "studio" };
	await open("#/profile");
	const held = Promise.withResolvers<void>();
	fake.cardClassesHeld = held.promise;
	fake.activeGrant = { ...studioCard(), remaining_stock: 6 };
	const confirm = window.confirm;
	window.confirm = () => true;
	try {
		await press("Cancel registration");
		expect(fake.registrations[0].status).toBe("cancelled");
		expect(host.querySelector('[role="img"][aria-label="7 of 12 used"]')).not.toBeNull();
		await go("#home");
		expect(text()).toContain("5 of 12 entries left");
		await act(async () => held.resolve());
		expect(text()).toContain("6 of 12 entries left");
		await go("#/profile");
		expect(host.querySelector('[role="img"][aria-label="6 of 12 used"]')).not.toBeNull();
	} finally {
		held.resolve();
		window.confirm = confirm;
	}
});

test("a card from the previous account is hidden while the next account's card is loading", async () => {
	signedIn();
	fake.activeGrant = studioCard();
	fake.publicClasses = [lesson()];
	fake.classTemplates = { one: "studio" };
	await open("");
	expect(text()).toContain("5 of 12 entries left");
	const held = Promise.withResolvers<void>();
	fake.cardClassesHeld = held.promise;
	fake.activeGrant = { ...studioCard(), remaining_stock: 2 };
	try {
		await act(async () => fake.setSession(fakeSession("another-dancer")));
		expect(text()).not.toContain("5 of 12 entries left");
		await act(async () => held.resolve());
		expect(text()).toContain("2 of 12 entries left");
	} finally {
		await act(async () => held.resolve());
	}
});
