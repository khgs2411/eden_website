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
