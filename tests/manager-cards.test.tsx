import { act } from "react";
import { beforeAll, expect, test } from "bun:test";
import { fake, host, open, press, setupSite, submit, text, type } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();
beforeAll(async () => { await import("../src/features/manager/console"); });

test("the card type form derives its mode from the entries and validity", async () => {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["memberships.read", "memberships.manage", "templates.manage", "customers.read"];
	await open("#/manage/cards");
	for (const [stock, days, mode] of [["", "", "infinite"], ["8", "", "stock"], ["", "60", "limited"], ["8", "60", "limited_stock"]]) {
		await press("New type");
		await type("name", mode);
		await type("stock", stock);
		await type("days", days);
		await submit();
		expect(fake.writes.at(-1)).toMatchObject(["memberships.createType", { mode }]);
	}
});

test("expired and used-up cards remain visible and replacement uses setForCustomer", async () => {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["memberships.read", "memberships.manage", "memberships.adjust_stock", "customers.read"];
	fake.customers = [{
		customerId: "dancer", userId: null, displayName: "Dancer", phoneNumber: null, contactEmail: null,
		identityStatus: "unlinked", customerOrigin: "manual", status: "active", metadata: {}, createdAt: "2025-01-01", updatedAt: "2025-01-01",
	}];
	fake.membershipTypes = [{ id: "type", name: "Eight entries", mode: "limited_stock", renewal: "none", default_stock: 8, default_duration_days: 60, template_id: null, status: "active", created_at: "2025-01-01", updated_at: "2025-01-01" }];
	fake.membershipGrants = [{ id: "old", customer_id: "dancer", user_id: null, membership_type_id: "type", mode: "limited_stock", valid_from: "2025-01-01", valid_until: "2025-02-01", total_stock: 8, remaining_stock: 3, status: "active", created_at: "2025-01-01", updated_at: "2025-01-01" }];
	await open("#/manage/customers");
	await press("Dancer");
	expect(text()).toContain("Expired");
	await press("Replace card");
	await submit();
	expect(fake.writes.at(-1)).toMatchObject(["memberships.setForCustomer", { customerId: "dancer", membershipTypeId: "type" }]);
	const api = fake.client.management.memberships;
	const original = api.adjustStock;
	const held = Promise.withResolvers<void>();
	let attempts = 0;
	api.adjustStock = async (input) => {
		attempts++;
		await held.promise;
		return original(input);
	};
	try {
		const minus = Array.from(host.querySelectorAll("button")).find((button) => button.textContent === "− Entry")!;
		const plus = Array.from(host.querySelectorAll("button")).find((button) => button.textContent === "+ Entry")!;
		await act(async () => { minus.click(); minus.click(); plus.click(); });
		expect(host.querySelector("dialog")).toBeNull();
		expect(minus.disabled).toBe(true);
		expect(plus.disabled).toBe(true);
		expect(attempts).toBe(1);
		await act(async () => held.resolve());
		expect(fake.writes.at(-1)).toEqual(["memberships.adjustStock", { membershipGrantId: "grant-2", stockDelta: -1 }]);
		expect(minus.disabled).toBe(false);
		expect(plus.disabled).toBe(false);
	} finally {
		held.resolve();
		api.adjustStock = original;
	}
});
