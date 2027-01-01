import { beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { addDays, israelToday, weekdayOf, fromIsrael } from "../src/lib/israel-time";
import { dayMonth } from "../src/features/manager/dates";
import { fake, host, open, press, setupSite, submit, text, type } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";
import { lessonOf, ruleOf, templateOf } from "./support/fake-console";

setupSite();
beforeAll(async () => {
	await import("../src/features/manager/console");
});

async function openTemplates(permissions = ["templates.manage", "schedules.manage", "schedules.delete", "classes.update", "classes.create"]) {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = permissions;
	await open("#/manage/templates");
}
const openRow = () => act(async () => host.querySelector<HTMLButtonElement>("tbody button")!.click());
const click = (selector: string) => act(async () => host.querySelector<HTMLInputElement>(selector)!.click());
const level = { key: "level", label: "Level", type: "text", required: false, visible: true } as const;
const lengthField = { key: "duration_minutes", label: "Duration in minutes", type: "number", required: false, visible: false };

const ticketField = { key: "ticket_link", label: "Ticket link", type: "URL", required: false, visible: true };
const noteField = { key: "note", label: "Note", type: "text", required: false, visible: true };

test("a new template declares its public booking fields and keeps its length hidden", async () => {
	await openTemplates();
	await press("New template");
	await type("name", "Kizomba");
	await type("place", "Hall");
	await type("minutes", "90");
	await type("places", "8");
	await type("ticketLink", "https://example.com/tickets");
	await type("note", "Pay at the door");
	await submit();

	expect(fake.writes).toEqual([
		[
			"templates.create",
			{
				name: "Kizomba",
				category: "other",
				description: null,
				defaultLocation: "Hall",
				defaultCapacity: 8,
				defaultRegistrationPolicy: "approval_required",
				defaultVisibility: "public",
				defaultMembershipRequirement: "none",
				customFields: [lengthField, ticketField, noteField],
				customDefaults: { duration_minutes: 90, ticket_link: "https://example.com/tickets", note: "Pay at the door" },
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

	const fields = { templateId: "bachata", customFields: [level, lengthField, ticketField, noteField], customDefaults: { level: "open", duration_minutes: 75 } };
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
	const first = israelToday();
	const second = addDays(first, 7);
	const third = addDays(first, 14);
	fake.schedules = [ruleOf({ id: "weekly", starts_on: first, weekdays: [weekdayOf(first)] })];
	fake.occurrences = [{ date: second, skipped: true }];
	fake.classes = [lessonOf({ id: "made", schedule_id: "weekly", generated_for_date: third })];
	await openTemplates();
	await openRow();
	await press(dayMonth(first, "en"));
	await press(dayMonth(second, "en"));
	await press(dayMonth(third, "en"));

	expect(fake.writes).toEqual([
		["schedules.skipDate", { scheduleId: "weekly", date: first }],
		["schedules.unskipDate", { scheduleId: "weekly", date: second }],
	]);
	expect(text()).toContain("There is already a class on this date.");
});

test("creating more classes counts existing and skipped occurrences across weekdays", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	fake.schedules = [ruleOf({ id: "weekly", weekdays: [0, 2] })];
	fake.occurrences = [{ date: "2099-01-11", skipped: true }];
	fake.classes = ["2099-01-04", "2099-01-06"].map((date) => lessonOf({
		id: date, schedule_id: "weekly", generated_for_date: date, starts_at: fromIsrael(date, "18:30"),
	}));
	await openTemplates();
	await openRow();
	await press("Create classes");
	await type("count", "2");
	await submit();
	expect(fake.writes).toEqual([["schedules.generate", { scheduleId: "weekly", generationCount: 5 }]]);
	expect(fake.classes.map((lesson) => lesson.generated_for_date)).toEqual(["2099-01-04", "2099-01-06", "2099-01-13", "2099-01-18"]);
});

test("generation beyond the schedule limit creates nothing and explains why", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	fake.schedules = [ruleOf({ id: "weekly", ends_on: "2099-01-11" })];
	await openTemplates();
	await openRow();
	await press("Create classes");
	await type("count", "3");
	await submit();
	expect(fake.writes).toEqual([]);
	expect(text()).toContain("new weekly time");

	fake.schedules = [ruleOf({ id: "weekly" })];
	fake.classes = [lessonOf({ id: "made", schedule_id: "weekly", generated_for_date: "2099-01-04", starts_at: fromIsrael("2099-01-04", "18:30") })];
	await openTemplates();
	await openRow();
	await press("Create classes");
	await type("count", "52");
	await submit();
	expect(fake.writes).toEqual([]);
	expect(text()).toContain("new weekly time");
});

test("a weekly time is paused and resumed without extra classes, and deleted after a warning", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	fake.schedules = [ruleOf({ id: "weekly" })];
	fake.classes = [lessonOf({ id: "made", schedule_id: "weekly", generated_for_date: "2099-01-04", starts_at: fromIsrael("2099-01-04", "18:30") })];
	await openTemplates();
	await openRow();
	await press("Pause");
	await press("Resume");
	expect(fake.classes).toHaveLength(1);
	await press("Delete");
	expect(text()).toContain("Every class it created is deleted too (1)");
	expect(fake.writes).toHaveLength(2);
	await submit();
	expect(fake.writes).toEqual([
		["schedules.pause", "weekly"],
		["schedules.update", { scheduleId: "weekly", status: "active", generationCount: 1 }],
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

test("template and weekly time actions are visible only with their permissions", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	fake.schedules = [ruleOf({ id: "weekly" })];
	const buttons = () => [...host.querySelectorAll("button")].map((button) => button.textContent);
	await openTemplates(["templates.manage"]);
	await openRow();
	expect(buttons()).not.toContain("One-off class");
	expect(buttons()).not.toContain("New weekly time");
	expect(buttons()).not.toContain("Create classes");
	expect(buttons()).toContain("Edit template");
	await openTemplates(["templates.manage", "schedules.manage"]);
	await openRow();
	expect(buttons()).toContain("Create classes");
	expect(buttons()).not.toContain("Delete");
});

test("resuming refuses to publish a missing first occurrence", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	fake.schedules = [ruleOf({ id: "weekly", status: "paused" })];
	await openTemplates();
	await openRow();
	await press("Resume");
	expect(fake.writes).toEqual([]);
	expect(fake.classes).toEqual([]);
	expect(text()).toContain("first date");
});

test("creating more refuses to recreate an earlier class whose start was edited", async () => {
	fake.templates = [templateOf({ id: "bachata" })];
	fake.schedules = [ruleOf({ id: "weekly" })];
	fake.classes = [lessonOf({ id: "moved", schedule_id: "weekly", generated_for_date: "2099-01-04", starts_at: fromIsrael("2099-01-04", "19:00") })];
	await openTemplates();
	await openRow();
	await press("Create classes");
	await type("count", "1");
	await submit();
	expect(fake.writes).toEqual([]);
	expect(text()).toContain("start time was changed");
});
