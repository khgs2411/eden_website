import { beforeAll, expect, test } from "bun:test";
import { fake, open, press, setupSite, submit, type } from "./support/app";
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
