import { beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { fake, host, open, press, setupSite, submit, text, type } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";
import { lessonOf, ruleOf, templateOf } from "./support/fake-console";

setupSite();
beforeAll(async () => {
	await import("../src/features/manager/console");
});

async function openTemplates() {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["templates.manage", "schedules.manage", "classes.update", "classes.create"];
	await open("#/manage/templates");
}
const openRow = () => act(async () => host.querySelector<HTMLButtonElement>("tbody button")!.click());
const click = (selector: string) => act(async () => host.querySelector<HTMLInputElement>(selector)!.click());
const level = { key: "level", label: "Level", type: "text", required: false, visible: true } as const;
const lengthField = { key: "duration_minutes", label: "Duration in minutes", type: "number", required: false, visible: false };

test("a new template keeps its length in a hidden field of its own", async () => {
	await openTemplates();
	await press("New template");
	await type("name", "Kizomba");
	await type("place", "Hall");
	await type("minutes", "90");
	await type("places", "8");
	await submit();

	expect(fake.writes).toEqual([
		[
			"templates.create",
			{
				name: "Kizomba",
				description: null,
				defaultLocation: "Hall",
				defaultCapacity: 8,
				defaultRegistrationPolicy: "approval_required",
				defaultVisibility: "public",
				defaultMembershipRequirement: "none",
				customFields: [lengthField],
				customDefaults: { duration_minutes: 90 },
			},
		],
	]);
});

test("editing a template keeps its other fields, and updates upcoming classes only if chosen", async () => {
	fake.templates = [templateOf({ id: "bachata", custom_fields: [level], custom_defaults: { level: "open", duration_minutes: 75 } })];
	await openTemplates();
	await openRow();
	await press("Edit template");
	await submit();
	await press("Edit template");
	await click('input[name="apply"]');
	await submit();

	const fields = { templateId: "bachata", customFields: [level, lengthField], customDefaults: { level: "open", duration_minutes: 75 } };
	expect(fake.writes).toMatchObject([
		["templates.update", { ...fields, applyToUpcomingLessons: true }],
		["templates.update", { ...fields, applyToUpcomingLessons: false }],
	]);
});

test("a weekly time is created on the chosen days, in Israel, with the template's length", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	await openTemplates();
	await openRow();
	await press("New weekly time");
	await submit();
	expect(text()).toContain("Choose at least one day.");
	expect(fake.writes).toEqual([]);

	await click('input[name="d1"]');
	await click('input[name="d3"]');
	await type("from", "2099-01-04");
	await type("to", "2099-03-29");
	await submit();

	expect(fake.writes).toEqual([
		[
			"schedules.create",
			{
				templateId: "bachata",
				name: "Bachata",
				status: "active",
				recurrenceType: "weekly",
				weekdays: [1, 3],
				startsOn: "2099-01-04",
				endsOn: "2099-03-29",
				startTime: "18:30",
				durationMinutes: 75,
				timezone: "Asia/Jerusalem",
				generationCount: 4,
			},
		],
	]);
});

test("a date is skipped or restored by pressing it, unless it already has a class", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	fake.schedules = [ruleOf({ id: "weekly" })];
	fake.occurrences = [
		{ date: "2099-01-04", skipped: false },
		{ date: "2099-01-11", skipped: true },
		{ date: "2099-01-18", skipped: false },
	];
	fake.classes = [lessonOf({ id: "made", schedule_id: "weekly", generated_for_date: "2099-01-18" })];
	await openTemplates();
	await openRow();
	await press("1/4");
	await press("1/11");
	await press("1/18");

	expect(fake.writes).toEqual([
		["schedules.skipDate", { scheduleId: "weekly", date: "2099-01-04" }],
		["schedules.unskipDate", { scheduleId: "weekly", date: "2099-01-11" }],
	]);
	expect(text()).toContain("There is already a class on this date.");
});

test("more classes are created, a weekly time is paused and resumed, and deleted after a warning", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	fake.schedules = [ruleOf({ id: "weekly" })];
	fake.classes = [lessonOf({ id: "made", schedule_id: "weekly" })];
	await openTemplates();
	await openRow();
	await press("Create classes");
	await type("count", "6");
	await submit();
	await press("Pause");
	fake.schedules = [ruleOf({ id: "weekly", status: "paused" })];
	await openTemplates();
	await openRow();
	await press("Resume");
	await press("Delete");
	expect(text()).toContain("Every class it created is deleted too (1)");
	expect(fake.writes).toHaveLength(3);
	await submit();

	expect(fake.writes).toEqual([
		["schedules.generate", { scheduleId: "weekly", generationCount: 6 }],
		["schedules.pause", "weekly"],
		["schedules.update", { scheduleId: "weekly", status: "active" }],
		["schedules.delete", "weekly"],
	]);
});

test("a template is switched off after it is confirmed", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	await openTemplates();
	await openRow();
	await press("Switch off");
	expect(fake.writes).toEqual([]);
	await submit();

	expect(fake.writes).toEqual([["templates.deactivate", "bachata"]]);
});
