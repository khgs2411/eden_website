import { expect, test } from "bun:test";
import { act } from "react";
import { fake, go, heading, host, open, settle, setupSite, text } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();

const rows = () => Array.from(host.querySelectorAll('[aria-labelledby="cards-heading"] tbody tr'));
const grant = (total: number, remaining: number) =>
	({ id: "grant", total_stock: total, remaining_stock: remaining, valid_until: null, type: { name: "Card", template_id: null } }) as unknown as NonNullable<typeof fake.activeGrant>;

test("every card shows its total and asks Eden for it on WhatsApp", async () => {
	await open("#/pricing");
	expect(heading()).toBe("Prices");
	const expected = [
		["a single class", "₪80"],
		["a card of 8 entries", "₪480"],
		["a card of 12 entries", "₪600"],
	];
	expect(rows()).toHaveLength(expected.length);
	rows().forEach((row, index) => {
		const [card, total] = expected[index];
		const link = new URL(row.querySelector("a")!.href);
		expect(row.querySelector("td:last-child")!.textContent).toContain(total);
		expect(link.host).toBe("wa.me");
		expect(link.searchParams.get("text")).toContain(`${card} for ${total}`);
	});
});

test("only the row matching the dancer's card is marked as theirs", async () => {
	fake.activeGrant = grant(8, 5);
	await open("#/pricing");
	expect(text()).not.toContain("Your card");
	await act(async () => fake.setSession(fakeSession()));
	await settle();
	expect(rows().map((row) => row.textContent!.includes("Your card"))).toEqual([false, true, false]);
	expect(rows()[1].textContent).toContain("5 entries left");
	expect(rows()[1].querySelector('a[href="#/profile"]')).not.toBeNull();

	fake.activeGrant = grant(10, 5);
	await open("#/pricing");
	expect(text()).not.toContain("Your card");
});

test("the prices stay when ClassKit fails", async () => {
	fake.failure = new Error("offline");
	await open("#/pricing");
	await act(async () => fake.setSession(fakeSession()));
	await settle();
	expect(text()).toContain("₪600");
	expect(text()).not.toContain("Your card");
});

test("a dancer with no card is sent from the personal area to the prices", async () => {
	fake.session = fakeSession();
	fake.acceptances.push({ documentType: "terms", documentLocale: "en", documentVersion: 1, context: "signup" });
	await open("#/profile");
	const link = host.querySelector('section a[href="#/pricing"]');
	expect(link).not.toBeNull();
	await go("#/pricing");
	expect(heading()).toBe("Prices");
});
