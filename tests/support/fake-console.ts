// The console's side of the fake ClassKit: its lists, what was written to it, and refusals.
import type { ClassKitClient, ClassTemplate } from "@class-kit/react";
import type { Lesson } from "../../src/features/manager/classes/class-model";

type Management = ClassKitClient["management"];

export const consoleDefaults = {
	classes: [] as Lesson[],
	templates: [] as ClassTemplate[],
	/** Every write asked for, in order, refused ones too. */
	writes: [] as [call: string, input: unknown][],
	/** The code a call fails with, by its name. */
	refusals: {} as Record<string, string>,
};

export function createFakeConsole(state: typeof consoleDefaults) {
	function write(call: string, input: unknown) {
		state.writes.push([call, input]);
		// ClassKit's own message, which no page may show.
		if (state.refusals[call]) throw Object.assign(new Error("ClassKit internal detail"), { code: state.refusals[call] });
	}
	function change(classId: string, fields: Partial<Lesson>) {
		const at = state.classes.findIndex((lesson) => lesson.id === classId);
		const changed = { ...state.classes[at]!, ...fields };
		state.classes[at] = changed;
		return { class: changed };
	}

	const classes: Pick<Management["classes"], "list" | "create" | "update" | "publish" | "draft" | "cancel" | "delete"> = {
		async list(options) {
			const { start, end } = options!.range!;
			return {
				classes: state.classes.filter((lesson) => Date.parse(lesson.starts_at) >= Date.parse(start) && Date.parse(lesson.starts_at) < Date.parse(end)),
			};
		},
		async create(input) {
			write("classes.create", input);
			const created = lessonOf({
				id: `class-${state.classes.length + 1}`,
				name: input.name,
				starts_at: input.startsAt,
				ends_at: input.endsAt,
				status: "draft",
			});
			state.classes.push(created);
			return { class: created };
		},
		async update(input) {
			write("classes.update", input);
			return change(input.classId, { name: input.name!, starts_at: input.startsAt!, ends_at: input.endsAt! });
		},
		async publish(classId) {
			write("classes.publish", classId);
			return change(classId, { status: "published" });
		},
		async draft(classId) {
			write("classes.draft", classId);
			return change(classId, { status: "draft" });
		},
		async cancel(classId, input) {
			write("classes.cancel", { classId, ...input });
			return change(classId, { lifecycle_status: "cancelled", temporal_status: "cancelled" });
		},
		async delete(classId) {
			write("classes.delete", classId);
			state.classes = state.classes.filter((lesson) => lesson.id !== classId);
			return { deleted: true } as Awaited<ReturnType<Management["classes"]["delete"]>>;
		},
	};
	const templates: Pick<Management["templates"], "list"> = {
		async list() {
			return { templates: [...state.templates] };
		},
	};
	const schedules: Pick<Management["schedules"], "skipDate"> = {
		async skipDate(input) {
			write("schedules.skipDate", input);
			return {} as Awaited<ReturnType<Management["schedules"]["skipDate"]>>;
		},
	};

	return { classes, templates, schedules };
}

export function lessonOf(fields: Partial<Lesson> & { id: string }) {
	return {
		name: "Salsa",
		starts_at: "2027-06-06T15:30:00.000Z",
		ends_at: "2027-06-06T16:30:00.000Z",
		capacity: 14,
		location: "Studio",
		registration_policy: "approval_required",
		status: "published",
		lifecycle_status: "created",
		temporal_status: "upcoming",
		schedule_id: null,
		generated_for_date: null,
		cancellation_reason: null,
		...fields,
	} as Lesson;
}

export function templateOf(fields: Partial<ClassTemplate> & { id: string }) {
	return {
		name: "Bachata",
		description: null,
		default_capacity: 10,
		default_location: "Hall",
		default_registration_policy: "auto_approve",
		custom_fields: [],
		custom_defaults: { duration_minutes: 75 },
		status: "active",
		...fields,
	} as unknown as ClassTemplate;
}
