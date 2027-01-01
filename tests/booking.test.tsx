import { expect, test } from "bun:test";
import type { ClassSummary } from "@class-kit/react";
import { fake, open, press, setupSite, text } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();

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
