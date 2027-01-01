import { expect, test } from "bun:test";
import { act } from "react";
import i18n from "../src/i18n";
import { punchCards } from "../src/data/site";
import { fake, heading, host, open, settle, setupSite, text } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();

const rows = () => Array.from(host.querySelectorAll('[aria-labelledby="cards-heading"] tbody tr'));
const money = (amount: number) => i18n.t("pricing.price", { amount });
const yourCard = () => i18n.t("pricing.yourCard");
const grant = (total: number, remaining: number) =>
	({ id: "grant", total_stock: total, remaining_stock: remaining, valid_until: null, type: { name: "Card", template_id: null } }) as unknown as NonNullable<typeof fake.activeGrant>;

test("the menu leads to the prices", async () => {
	await open("");
	await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Toggle menu"]')!.click());
	expect(host.querySelector('aside a[href="#/pricing"]')).not.toBeNull();
});

test("every card shows entries times price and asks Eden for it on WhatsApp", async () => {
	await open("#/pricing");
	expect(heading()).toBe(i18n.t("pricing.title"));
	expect(rows()).toHaveLength(punchCards.length);
	punchCards.forEach(({ entries, perEntry }, index) => {
		const total = money(entries * perEntry);
		const link = new URL(rows()[index].querySelector("a")!.href);
		expect(rows()[index].querySelector("td:last-child")!.textContent).toContain(total);
		expect(link.host).toBe("wa.me");
		expect(link.searchParams.get("text")).toBe(i18n.t("pricing.buyMessage", { card: i18n.t("pricing.cardAsk", { count: entries }), price: total }));
	});
});

test("only the row matching the dancer's card is marked, with the entries left", async () => {
	const matching = punchCards[1].entries;
	fake.activeGrant = grant(matching, 5);
	await open("#/pricing");
	expect(text()).not.toContain(yourCard());
	await act(async () => fake.setSession(fakeSession()));
	await settle();
	expect(rows().map((row) => row.textContent!.includes(yourCard()))).toEqual(punchCards.map((card) => card.entries === matching));
	expect(rows()[1].textContent).toContain(i18n.t("pricing.left", { count: 5 }));
	expect(rows()[1].querySelector('a[href="#/profile"]')).not.toBeNull();

	fake.activeGrant = grant(matching + 1, 5);
	await open("#/pricing");
	expect(text()).not.toContain(yourCard());
});

test("the prices stay when ClassKit fails", async () => {
	fake.session = fakeSession();
	fake.failure = new Error("offline");
	await open("#/pricing");
	expect(rows()).toHaveLength(punchCards.length);
	expect(text()).not.toContain(yourCard());
});

test("a dancer with no card is sent from the personal area to the prices", async () => {
	fake.session = fakeSession();
	fake.acceptances.push({ documentType: "terms", documentLocale: "en", documentVersion: 1, context: "signup" });
	await open("#/profile");
	expect(host.querySelector('section a[href="#/pricing"]')).not.toBeNull();
});
