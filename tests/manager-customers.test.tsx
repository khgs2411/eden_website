import { beforeAll, expect, test } from "bun:test";
import { act } from "react";
import type { Customer } from "@class-kit/react";
import { fake, host, open, press, setupSite, submit, text, type } from "./support/app";
import { registrationOf } from "./support/fake-console";
import { fakeSession } from "./support/fake-class-kit";
import { dom } from "./support/dom";

setupSite();
beforeAll(async () => {
	await import("../src/features/manager/console");
});

function customerOf(id: string, name: string, createdAt: string): Customer {
	return {
		customerId: id,
		displayName: name,
		createdAt,
		updatedAt: createdAt,
		identityStatus: "unlinked",
		customerOrigin: "manual",
		status: "active",
		userId: null,
		phoneNumber: "0501234567",
		contactEmail: id + "@example.com",
		metadata: {},
	};
}

async function openCustomers() {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["customers.read"];
	await open("#/manage/customers");
}

test("customers are listed newest first and searched by contact details, with a detail for the selected row", async () => {
	fake.customers = [customerOf("a", "Alice", "2025-01-01"), customerOf("b", "", "2025-01-02")];
	fake.registrations = [
		registrationOf({
			customerId: "a",
			registrationStatus: "approved",
			status: "approved",
			class: { id: "class", name: "Upcoming class", startsAt: "2099-01-01T15:00:00Z", temporalStatus: "upcoming", registrationOpen: true },
		}),
	];
	await openCustomers();
	expect(host.querySelector("tbody")?.textContent).toContain("b@example.com");
	expect(host.querySelector("tbody button")?.textContent).toBe("b@example.com");
	const search = host.querySelector<HTMLInputElement>('input[type="search"]')!;
	await act(async () => {
		Object.getOwnPropertyDescriptor(dom.HTMLInputElement.prototype, "value")!.set!.call(search, "a@example.com");
		search.dispatchEvent(new dom.Event("input", { bubbles: true }) as unknown as Event);
	});
	expect(host.querySelector("tbody")?.textContent).not.toContain("b@example.com");
	await press("Alice");
	expect(text()).toContain("a@example.com");
	expect(text()).toContain("No account");
	expect(text()).toContain("Upcoming class");
	expect(text()).not.toContain("New customer");
});

test("customer writes send the contact fields, retain refused edits and allow status changes", async () => {
	const original = fake.client.product.getContext;
	fake.client.product.getContext = async () => {
		const response = await original();
		if (response.data?.product_user) response.data.product_user.role = "manager";
		return response;
	};
	try {
		await openCustomers();
		await press("New customer");
		await type("name", "Dana");
		await type("phone", "0501234567");
		await type("email", "dana@example.com");
		await submit();
		expect(fake.customers[0]?.displayName).toBe("Dana");
		await press("Edit");
		await type("name", "Dan");
		fake.refusals["customers.update"] = "conflict";
		await submit();
		expect(host.querySelector<HTMLInputElement>('input[name="name"]')?.value).toBe("Dan");
		delete fake.refusals["customers.update"];
		await submit();
		expect(fake.customers[0]?.displayName).toBe("Dan");
		await press("Deactivate");
		await submit();
		expect(fake.customers[0]?.status).toBe("inactive");
		await press("Reactivate");
		await submit();
		expect(fake.customers[0]?.status).toBe("active");
	} finally {
		fake.client.product.getContext = original;
	}
});

test("merge reviews a refreshed preview and retries a lost answer with the same request key", async () => {
	const source = customerOf("duplicate", "Duplicate", "2025-01-01");
	const survivor = { ...customerOf("account", "Account", "2025-01-02"), identityStatus: "linked" as const, userId: "user", contactEmail: null };
	fake.customers = [source, survivor];
	const api = fake.client.management.customers;
	const original = fake.client.product.getContext;
	const oldPreview = api.previewMerge;
	const oldMerge = api.merge;
	let previewCount = 0;
	const inputs: Parameters<typeof api.merge>[0][] = [];
	const comparison = (sourceValue: string | null, survivorValue: string | null) => ({ sourceValue, survivorValue, allowedSelections: ["source", "survivor"] as ("source" | "survivor")[] });
	fake.client.product.getContext = async () => {
		const response = await original();
		if (response.data?.product_user) response.data.product_user.role = "manager";
		return response;
	};
	api.previewMerge = async () => ({
		mergePreview: {
			previewToken: String(++previewCount), expiresAt: "2099-01-01", source, survivor,
			fieldComparisons: { displayName: comparison(source.displayName, survivor.displayName), contactEmail: comparison(source.contactEmail, survivor.contactEmail), phoneNumber: comparison(source.phoneNumber, survivor.phoneNumber), metadata: { carriedResult: {}, conflicts: [{ key: "level", source: { present: true, value: "beginner" }, survivor: { present: true, value: "advanced" }, allowedSelections: ["source", "survivor"] }] } },
			membershipResolution: { resolution: "no_active_membership", sourceGrant: null, survivorGrant: null, resultingActiveGrantId: null },
			registrations: { movedCount: 1, collisionCount: 0, samples: [], samplesTruncated: false },
			participants: { movedCount: 0, collisionCount: 0, samples: [], samplesTruncated: false },
			movementCounts: { membershipGrants: 0, membershipLedger: 0, classRegistrations: 1, classParticipants: 0 },
		},
	});
	api.merge = async (input) => {
		inputs.push(input);
		if (inputs.length === 1) throw Object.assign(new Error("stale"), { code: "merge_preview_stale" });
		throw new Error("Lost response");
	};
	try {
		await openCustomers();
		await press("Account");
		await press("Merge duplicate");
		await press("Duplicate");
		expect(host.querySelectorAll("dialog select")).toHaveLength(1);
		await submit();
		expect(previewCount).toBe(2);
		expect(inputs).toHaveLength(1);
		await submit();
		await submit();
		expect(inputs[1]!.previewToken).toBe("2");
		expect(inputs[2]).toEqual(inputs[1]);
		expect(inputs[1]!.fieldResolutions.contactEmail).toEqual({ selection: "source" });
		expect(inputs[1]!.fieldResolutions.phoneNumber).toEqual({ selection: "survivor" });
		expect(inputs[1]!.fieldResolutions.metadata.conflicts).toEqual({ level: { selection: "survivor" } });
	} finally {
		fake.client.product.getContext = original;
		api.previewMerge = oldPreview;
		api.merge = oldMerge;
	}
});

test("deleting a customer requires its own permission and confirmation", async () => {
	fake.customers = [customerOf("a", "Alice", "2025-01-01")];
	await openCustomers();
	await press("Alice");
	expect(text()).not.toContain("Delete permanently");
	fake.permissions = ["customers.read", "customers.delete"];
	await open("#/manage/customers");
	await press("Alice");
	await press("Delete permanently");
	expect(fake.customers).toHaveLength(1);
	await submit();
	expect(fake.writes.at(-1)).toEqual(["customers.delete", "a"]);
	expect(fake.customers).toHaveLength(0);
});

test("merging refreshes the survivor's card, history and upcoming classes in the open detail", async () => {
	const source = customerOf("duplicate", "Duplicate", "2025-01-01");
	const survivor = { ...customerOf("account", "Account", "2025-01-02"), identityStatus: "linked" as const, userId: "user" };
	fake.customers = [source, survivor];
	fake.membershipTypes = [{ id: "type", name: "Merged card", mode: "stock", renewal: "none", template_id: null, default_stock: 8, default_duration_days: null, status: "active", created_at: "2025-01-01", updated_at: "2025-01-01" }];
	const api = fake.client.management.customers;
	const original = fake.client.product.getContext;
	const oldPreview = api.previewMerge;
	const oldMerge = api.merge;
	const fields = { displayName: survivor.displayName, contactEmail: survivor.contactEmail, phoneNumber: survivor.phoneNumber };
	const compare = (sourceValue: string | null, survivorValue: string | null) => ({ sourceValue, survivorValue, allowedSelections: ["source", "survivor"] as ("source" | "survivor")[] });
	fake.client.product.getContext = async () => {
		const response = await original();
		if (response.data?.product_user) response.data.product_user.role = "manager";
		return response;
	};
	api.previewMerge = async () => ({
		mergePreview: {
			previewToken: "preview", expiresAt: "2099-01-01", source, survivor,
			fieldComparisons: { displayName: compare(source.displayName, survivor.displayName), contactEmail: compare(source.contactEmail, survivor.contactEmail), phoneNumber: compare(source.phoneNumber, survivor.phoneNumber), metadata: { carriedResult: {}, conflicts: [] } },
			membershipResolution: { resolution: "source_membership_moved", sourceGrant: null, survivorGrant: null, resultingActiveGrantId: "merged-card" },
			registrations: { movedCount: 1, collisionCount: 0, samples: [], samplesTruncated: false },
			participants: { movedCount: 0, collisionCount: 0, samples: [], samplesTruncated: false },
			movementCounts: { membershipGrants: 1, membershipLedger: 1, classRegistrations: 1, classParticipants: 0 },
		},
	});
	api.merge = async (input) => {
		const now = new Date().toISOString();
		fake.membershipGrants = [{ id: "merged-card", customer_id: survivor.customerId, user_id: survivor.userId, membership_type_id: "type", mode: "stock", valid_from: "2025-01-01", valid_until: null, total_stock: 8, remaining_stock: 5, status: "active", created_at: now, updated_at: now }];
		fake.membershipLedger = [{ id: "moved-history", customer_id: survivor.customerId, user_id: survivor.userId, membership_grant_id: "merged-card", event_type: "manager_adjustment", stock_delta: 1, class_id: null, class: null, registration_id: null, metadata: {}, created_by: null, created_at: now }];
		fake.membershipLedger.push({ ...fake.membershipLedger[0]!, id: "zero-history", event_type: "membership_set", stock_delta: 0, class_id: "class", class: { id: "class", name: "English class", starts_at: "2099-01-01T15:00:00Z" } });
		fake.registrations = [registrationOf({ customerId: survivor.customerId, registrationStatus: "approved", status: "approved", class: { id: "class", name: "Moved class", startsAt: "2099-01-01T15:00:00Z", temporalStatus: "upcoming", registrationOpen: true } })];
		const { mergePreview } = await api.previewMerge(input);
		return { customer: survivor, merge: {
			...mergePreview, mergeId: "merge", sourceCustomerId: source.customerId, survivorCustomerId: survivor.customerId, completedAt: now,
			fieldResolutions: { displayName: { selection: "survivor", finalValue: fields.displayName }, contactEmail: { selection: "survivor", finalValue: fields.contactEmail }, phoneNumber: { selection: "survivor", finalValue: fields.phoneNumber }, metadata: { conflicts: {}, finalValue: {} } },
		} };
	};
	try {
		fake.session = fakeSession();
		fake.canEnter = true;
		fake.permissions = ["customers.read", "memberships.read"];
		await open("#/manage/customers");
		await press("Account");
		expect(text()).not.toContain("Merged card");
		expect(text()).not.toContain("Manual adjustment");
		expect(text()).not.toContain("Moved class");
		await press("Merge duplicate");
		await press("Duplicate");
		await submit();
		expect(text()).toContain("Merged card");
		expect(host.querySelector("[role=img][aria-label=\"5 of 8 left\"]")?.children).toHaveLength(8);
		expect(text()).toContain("Manual adjustment");
		const historyRow = Array.from(host.querySelectorAll("tbody tr")).find((row) => row.textContent?.includes("English class"))!;
		expect(historyRow.querySelectorAll("td")[2]?.textContent).toBe("");
		expect(historyRow.querySelectorAll("td")[1]?.querySelectorAll("bdi")).toHaveLength(2);
		expect(text()).toContain("Moved class");
	} finally {
		fake.client.product.getContext = original;
		api.previewMerge = oldPreview;
		api.merge = oldMerge;
	}
});
