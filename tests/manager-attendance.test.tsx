import { beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { fake, host, open, press, setupSite, submit, text, type } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";
import { lessonOf, registrationOf } from "./support/fake-console";

setupSite();
beforeAll(async () => {
	await import("../src/features/manager/console");
});
test("attendance opens once with absent marks that can be corrected after finishing, and a refused mark is undone", async () => {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["classes.update", "attendance.manage", "customers.read"];
	fake.classes = [
		lessonOf({
			id: "class",
			starts_at: "2020-01-01T15:00:00Z",
			ends_at: "2020-01-01T16:00:00Z",
			temporal_status: "ended",
			registration_cancellation_cutoff_hours: 0,
		}),
	];
	fake.customers = [
		{
			customerId: "customer",
			userId: null,
			identityStatus: "unlinked",
			customerOrigin: "manual",
			status: "active",
			displayName: "",
			contactEmail: "dana@example.com",
			phoneNumber: null,
			metadata: {},
			createdAt: "2020-01-01",
			updatedAt: "2020-01-01",
		},
	];
	fake.customers.push({ ...fake.customers[0]!, customerId: "walk-in", displayName: "Walk-in dancer" });
	fake.registrations = [registrationOf({ registrationStatus: "approved", status: "approved" }), registrationOf({ id: "missing-registration", customerId: "missing", registrationStatus: "approved", status: "approved" })];
	await open("#/manage/classes");
	await press("Past");
	await act(async () => host.querySelector<HTMLButtonElement>("tbody button")!.click());
	await press("Open attendance");
	expect(fake.participants[0]?.attendance_status).toBe("absent");
	expect(text()).toContain("dana@example.com");
	expect(text()).toContain("Customer no longer available");
	expect(text()).not.toContain("Open attendance");
	const tick = async () => act(async () => host.querySelector<HTMLInputElement>('tbody input[type="checkbox"]')!.click());
	fake.refusals["attendance.updateParticipant"] = "bad_request";
	await tick();
	expect(fake.participants[0]?.attendance_status).toBe("absent");
	expect(host.querySelector<HTMLInputElement>('tbody input[type="checkbox"]')?.checked).toBe(false);
	delete fake.refusals["attendance.updateParticipant"];
	await tick();
	expect(fake.participants[0]?.attendance_status).toBe("present");
	await press("Add walk-in");
	await press("Walk-in dancer");
	expect(fake.participants[2]?.participant_kind).toBe("walk_in");
	await press("Trial class");
	await type("name", "Trial dancer");
	await submit();
	expect(fake.participants[3]?.trial_name).toBe("Trial dancer");
	await press("Finish attendance");
	await submit();
	expect(fake.classes[0]?.lifecycle_status).toBe("completed");
	expect(text()).not.toContain("Open attendance");
	expect(text()).not.toContain("Add walk-in");
	await tick();
	expect(fake.participants[0]?.attendance_status).toBe("absent");
	expect(fake.writes.filter(([call]) => call === "attendance.start")).toHaveLength(1);
});

test("attendance is offered only on or after the class day and after cancellation closes", async () => {
	const originalNow = Date.now;
	Date.now = () => Date.parse("2027-01-01T10:00:00Z");
	try {
		fake.session = fakeSession();
		fake.canEnter = true;
		fake.permissions = ["classes.update", "attendance.manage"];
		fake.classes = [
			lessonOf({ id: "before-cutoff", name: "Before cutoff", starts_at: "2027-01-01T18:00:00Z", registration_cancellation_cutoff_hours: 2 }),
			lessonOf({ id: "tomorrow", name: "Tomorrow", starts_at: "2027-01-02T10:00:00Z", registration_cancellation_cutoff_hours: 48 }),
			lessonOf({ id: "ready", name: "Ready", starts_at: "2027-01-01T14:00:00Z", registration_cancellation_cutoff_hours: 5 }),
		];
		await open("#/manage/classes");
		const selectClass = (name: string) => act(async () => Array.from(host.querySelectorAll<HTMLTableRowElement>("tbody tr")).find((row) => row.textContent?.includes(name))!.querySelector("button")!.click());
		for (const name of ["Before cutoff", "Tomorrow"]) {
			await selectClass(name);
			expect(text()).not.toContain("Open attendance");
		}
		await selectClass("Ready");
		expect(text()).toContain("Open attendance");
	} finally {
		Date.now = originalNow;
	}
});
