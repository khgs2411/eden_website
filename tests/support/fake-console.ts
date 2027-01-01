// The console's side of the fake ClassKit: its lists, what was written to it, and refusals.
import type { ClassKitClient, ClassTemplate } from "@class-kit/react";
import type { Lesson } from "../../src/features/manager/classes/class-model";

type Management = ClassKitClient["management"];
type Rule = Awaited<ReturnType<Management["schedules"]["list"]>>["schedules"][number];

export const consoleDefaults = {
	classes: [] as Lesson[],
	templates: [] as ClassTemplate[],
	schedules: [] as Rule[],
	/** The dates a weekly time's preview answers with. */
	occurrences: [] as { date: string; skipped: boolean }[],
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
	const templates: Pick<Management["templates"], "list" | "create" | "update" | "deactivate"> = {
		async list() {
			return { templates: [...state.templates] };
		},
		async create(input) {
			write("templates.create", input);
			const template = templateOf({ id: "new-template", name: input.name });
			state.templates.push(template);
			return { template };
		},
		async update(input) {
			write("templates.update", input);
			return { template: state.templates.find((item) => item.id === input.templateId)!, updatedClassCount: 0 };
		},
		async deactivate(templateId) {
			write("templates.deactivate", templateId);
			return {} as Awaited<ReturnType<Management["templates"]["deactivate"]>>;
		},
	};
	/** A schedule write the tests only need to see. */
	const noted = async <T>(call: string, input: unknown, answer = {}) => {
		write(call, input);
		return answer as T;
	};
	type Answer<Name extends keyof Management["schedules"]> = Awaited<ReturnType<Management["schedules"][Name]>>;
	const schedules: Pick<Management["schedules"], "list" | "preview" | "create" | "update" | "generate" | "pause" | "delete" | "skipDate" | "unskipDate"> = {
		async list() {
			return { schedules: [...state.schedules] };
		},
		async preview() {
			return { occurrences: state.occurrences } as Answer<"preview">;
		},
		create: (input) => noted<Answer<"create">>("schedules.create", input, { generation: { created_count: input.generationCount } }),
		update: (input) => noted<Answer<"update">>("schedules.update", input),
		generate: (input) => noted<Answer<"generate">>("schedules.generate", input, { created_count: input.generationCount }),
		pause: (scheduleId) => noted<Answer<"pause">>("schedules.pause", scheduleId),
		delete: (scheduleId) => noted<Answer<"delete">>("schedules.delete", scheduleId),
		skipDate: (input) => noted<Answer<"skipDate">>("schedules.skipDate", input),
		unskipDate: (input) => noted<Answer<"unskipDate">>("schedules.unskipDate", input),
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

export function ruleOf(fields: Partial<Rule> & { id: string }) {
	return {
		template_id: "bachata",
		name: "Bachata",
		status: "active",
		weekdays: [0],
		starts_on: "2099-01-04",
		ends_on: null,
		start_time: "18:30:00",
		duration_minutes: 75,
		...fields,
	} as Rule;
}
