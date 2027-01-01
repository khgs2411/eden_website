import { beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { fake, host, open, press, setupSite, text } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";
import { lessonOf, registrationOf } from "./support/fake-console";

setupSite();
beforeAll(async () => {
	await import("../src/features/manager/console");
});
async function openRequests() {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["registrations.manage", "classes.update"];
	await open("#/manage/requests");
}
test("a pending request can be approved only when a place remains", async () => {
	fake.classes = [lessonOf({ id: "class", capacity: 1, status: "published", starts_at: "2099-01-01T15:00:00Z" })];
	fake.registrations = [registrationOf({ id: "second" }), registrationOf({ id: "first" })];
	await openRequests();
	await press("Approve");
	expect(fake.registrations[1]!.registrationStatus).toBe("approved");
	await press("Approve");
	expect(fake.registrations[0]!.registrationStatus).toBe("pending");
	expect(text()).toContain("The class is full");
	await press("Decline");
	expect(fake.registrations[0]!.registrationStatus).toBe("rejected");
	await press("Handled");
	expect(text()).toContain("Declined");
	expect(text()).toContain("Registered");
});

test("a class roster can add and remove customers directly", async () => {
	fake.classes = [lessonOf({ id: "class", capacity: 2, starts_at: "2099-01-01T15:00:00Z", ends_at: "2099-01-01T16:00:00Z" })];
	fake.customers = [
		{
			customerId: "customer",
			userId: null,
			identityStatus: "unlinked",
			customerOrigin: "manual",
			status: "active",
			displayName: " ",
			phoneNumber: null,
			contactEmail: "dana@example.com",
			createdAt: "2026-01-01",
			updatedAt: "2026-01-01",
			metadata: {},
		},
	];
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["registrations.manage", "customers.read", "classes.update"];
	await open("#/manage/classes");
	await act(async () => host.querySelector<HTMLButtonElement>("tbody button")!.click());
	await press("Add customer");
	await press("dana@example.com");
	expect(fake.registrations[0]?.registrationStatus).toBe("approved");
	await press("Remove");
	expect(fake.registrations[0]?.registrationStatus).toBe("approved");
	expect(host.querySelector("dialog")?.textContent).toContain("dana@example.com");
	expect(host.querySelector("dialog")?.textContent).toContain("Salsa");
	await press("Close");
	expect(fake.registrations[0]?.registrationStatus).toBe("approved");
	await press("Remove");
	await press("Remove");
	expect(fake.registrations[0]?.registrationStatus).toBe("cancelled");
});

test("a usable covering card warns when a request belongs to a different grant", async () => {
	fake.classes = [lessonOf({ id: "class", template_id: "template", starts_at: "2099-01-01T15:00:00Z" })];
	fake.registrations = [registrationOf({ id: "request", customerId: "customer", membershipGrantId: "old" })];
	fake.membershipTypes = [{ id: "type", name: "Eight entries", mode: "stock", renewal: "none", default_stock: 8, default_duration_days: null, template_id: "template", status: "active", created_at: "2025-01-01", updated_at: "2025-01-01" }];
	fake.membershipGrants = [{ id: "current", customer_id: "customer", user_id: null, membership_type_id: "type", mode: "stock", valid_from: "2025-01-01", valid_until: null, total_stock: 8, remaining_stock: 3, status: "active", created_at: "2025-01-01", updated_at: "2025-01-01" }];
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["registrations.manage", "classes.update", "memberships.read"];
	await open("#/manage/requests");
	expect(text()).toContain("The request predates the card");
});
