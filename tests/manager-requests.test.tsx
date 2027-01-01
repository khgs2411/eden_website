import { beforeAll, expect, test } from "bun:test";
import { fake, open, press, setupSite, text } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";
import { lessonOf, registrationOf } from "./support/fake-console";

setupSite();
beforeAll(async () => { await import("../src/features/manager/console"); });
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
});
