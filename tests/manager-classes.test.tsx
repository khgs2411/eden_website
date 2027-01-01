import { afterAll, beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { dom } from "./support/dom";
import { fake, host, open, press, setupSite, submit, text, type } from "./support/app";
import { lessonOf, templateOf } from "./support/fake-console";
import { fakeSession } from "./support/fake-class-kit";

setupSite();
const deviceZone = process.env.TZ;
beforeAll(async () => {
	// A device nowhere near Israel.
	process.env.TZ = "America/New_York";
	await import("../src/features/manager/console");
});
afterAll(() => {
	if (deviceZone === undefined) delete process.env.TZ;
	else process.env.TZ = deviceZone;
});

async function openClasses(permissions = ["classes.update", "classes.create", "classes.publish", "classes.draft", "classes.cancel", "classes.delete", "templates.manage", "schedules.manage"]) {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = permissions;
	await open("#/manage/classes");
}
const openRow = () => act(async () => host.querySelector<HTMLButtonElement>("tbody button")!.click());
const written = () => fake.writes.map(([call]) => call);
const input = (name: string) => host.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;

async function fillClass(date: string) {
	await press("New class");
	await type("name", "Salsa night");
	await type("date", date);
	await type("start", "18:30");
	await type("end", "20:00");
	await type("place", "Studio");
	await type("places", "12");
}

test("a new class is saved as a draft at the Israel time typed, in winter and in summer", async () => {
	await openClasses();
	await fillClass("2099-01-15");
	await submit();
	await fillClass("2099-07-15");
	await submit();

	const fields = {
		name: "Salsa night",
		category: "other",
		capacity: 12,
		location: "Studio",
		registrationPolicy: "approval_required",
		templateId: null,
		status: "draft",
		visibility: "public",
		membershipRequirement: "none",
	};
	expect(fake.writes).toEqual([
		["classes.create", { ...fields, startsAt: "2099-01-15T16:30:00.000Z", endsAt: "2099-01-15T18:00:00.000Z" }],
		["classes.create", { ...fields, startsAt: "2099-07-15T15:30:00.000Z", endsAt: "2099-07-15T17:00:00.000Z" }],
	]);
	expect(text()).toContain("18:30 - 20:00");
});

test("a class from a template starts with the template's details and length", async () => {
	fake.templates = [templateOf({ id: "bachata", category: "vogue" })];
	await openClasses();
	await press("New class");
	const select = host.querySelector<HTMLSelectElement>('select[name="template"]')!;
	await act(async () => {
		select.value = "bachata";
		select.dispatchEvent(new dom.Event("change", { bubbles: true }) as unknown as Event);
	});
	await type("date", "2099-01-15");
	await submit();

	expect(fake.writes[0]![1]).toMatchObject({
		templateId: "bachata",
		category: "vogue",
		name: "Bachata",
		location: "Hall",
		capacity: 10,
		registrationPolicy: "auto_approve",
		startsAt: "2099-01-15T16:30:00.000Z",
		endsAt: "2099-01-15T17:45:00.000Z",
	});
});

test("each action on a class writes that change to it", async () => {
	fake.classes = [lessonOf({ id: "one", status: "draft", starts_at: "2099-06-07T15:30:00.000Z", ends_at: "2099-06-07T16:30:00.000Z" })];
	await openClasses();
	await openRow();
	await press("Publish on the site");
	await press("Return to draft");
	await press("Edit");
	await type("place", "Roof");
	await submit();
	await press("Cancel class");
	await type("reason", " Rain ");
	await submit();

	expect(fake.writes).toEqual([
		["classes.publish", "one"],
		["classes.draft", "one"],
		[
			"classes.update",
			{
				classId: "one",
				name: "Salsa",
				category: "other",
				startsAt: "2099-06-07T15:30:00.000Z",
				endsAt: "2099-06-07T16:30:00.000Z",
				capacity: 14,
				location: "Roof",
				registrationPolicy: "approval_required",
			},
		],
		["classes.cancel", { classId: "one", reason: "Rain", exposeReasonToUsers: true }],
	]);
});

test("a refused write keeps the dialog and what was typed, and says why in the site's words", async () => {
	fake.refusals = { "classes.create": "conflict" };
	await openClasses();
	await fillClass("2099-01-15");
	await submit();

	expect(input("name").value).toBe("Salsa night");
	expect(text()).toContain("That isn't possible as things stand now.");
	expect(text()).not.toContain("ClassKit internal detail");
});

const cancelled = lessonOf({
	id: "gone",
	lifecycle_status: "cancelled",
	temporal_status: "cancelled",
	starts_at: "2099-06-07T15:30:00.000Z",
	schedule_id: "weekly",
	generated_for_date: "2099-06-07",
});

async function deleteCancelled() {
	fake.classes = [cancelled];
	await openClasses();
	await act(async () => host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click());
	await openRow();
	await press("Delete permanently");
}

test("deleting a class of a weekly time skips its date first, unless unticked", async () => {
	await deleteCancelled();
	await submit();
	expect(fake.writes).toEqual([
		["schedules.skipDate", { scheduleId: "weekly", date: "2099-06-07" }],
		["classes.delete", "gone"],
	]);

	fake.writes = [];
	await deleteCancelled();
	await act(async () => input("skip").click());
	await submit();
	expect(written()).toEqual(["classes.delete"]);
});

test("a date that couldn't be skipped leaves the class", async () => {
	fake.refusals = { "schedules.skipDate": "forbidden" };
	await deleteCancelled();
	await submit();

	expect(written()).toEqual(["schedules.skipDate"]);
	expect(fake.classes).toHaveLength(1);
	expect(text()).toContain("This account isn't allowed to do that.");
});

test("class mutations are visible only with their respective permission", async () => {
	const buttons = () => [...host.querySelectorAll("button")].map((button) => button.textContent);
	fake.classes = [lessonOf({ id: "draft", status: "draft", starts_at: "2099-06-07T15:30:00.000Z" })];
	await openClasses(["classes.update"]);
	await openRow();
	for (const label of ["New class", "Publish on the site", "Cancel class"]) expect(buttons()).not.toContain(label);
	expect(buttons()).toContain("Edit");

	fake.classes = [lessonOf({ id: "published", starts_at: "2099-06-07T15:30:00.000Z" })];
	await openClasses(["classes.update"]);
	await openRow();
	expect(buttons()).not.toContain("Return to draft");

	fake.classes = [cancelled];
	await openClasses(["classes.update", "schedules.manage"]);
	await act(async () => host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click());
	await openRow();
	expect(buttons()).not.toContain("Delete permanently");
	expect(fake.writes).toEqual([]);

	await openClasses(["classes.update", "classes.delete"]);
	await act(async () => host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click());
	await openRow();
	await press("Delete permanently");
	expect(input("skip")).toBeNull();
	await submit();
	expect(written()).toEqual(["classes.delete"]);
});
