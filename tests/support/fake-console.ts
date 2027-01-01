// The console's side of the fake ClassKit: its lists, what was written to it, and refusals.
import type { ClassKitClient, ClassTemplate, Customer, ManagementRegistrationSummary, ClassParticipant } from "@class-kit/react";
import { addDays, fromIsrael, weekdayOf } from "../../src/lib/israel-time";
import type { Lesson } from "../../src/features/manager/classes/class-model";

type Management = ClassKitClient["management"];
type Rule = Awaited<ReturnType<Management["schedules"]["list"]>>["schedules"][number];

export const consoleDefaults = {
	classes: [] as Lesson[],
	customers: [] as Customer[],
	registrations: [] as ManagementRegistrationSummary[],
	participants: [] as ClassParticipant[],
	templates: [] as ClassTemplate[],
	membershipTypes: [] as MembershipType[],
	membershipGrants: [] as MembershipGrant[],
	membershipLedger: [] as MembershipLedgerEntry[],
	schedules: [] as Rule[],
	/** Explicit skip flags for weekly time previews and generation. */
	occurrences: [] as { date: string; skipped: boolean }[],
	/** The saved drafts, by "type:locale", and the published version's id for each. */
	drafts: {} as Record<string, { revision: number; title: string; content_markdown: string; effective_at: null }>,
	published: {} as Record<string, string>,
	users: [] as { user_id: string; email: string; display_name: string | null; role: string; scope: string }[],
	teamRoles: ["manager", "user"].map((key) => ({ id: "role-" + key, key, name: key, level: 0, is_builtin: true, is_protected: true, permissions: [] as string[] })),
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

	function getCustomer(customerId: string) {
		const customer = state.customers.find((row) => row.customerId === customerId);
		if (!customer) throw Object.assign(new Error("Missing customer"), { code: "not_found" });
		return customer;
	}
	function changeCustomer(customerId: string, patch: Partial<Customer>) {
		const customer = getCustomer(customerId);
		Object.assign(customer, patch);
		return { customer: { ...customer } };
	}
	const customers: Pick<Management["customers"], "list" | "get" | "create" | "update" | "deactivate" | "reactivate" | "delete"> = {
		async list(options = {}) {
			const search = options.search?.toLowerCase() ?? "";
			const rows = state.customers
				.filter(
					(row) =>
						(!options.status || row.status === options.status) &&
						[row.displayName, row.phoneNumber, row.contactEmail].some((value) => value?.toLowerCase().includes(search)),
				)
				.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
			const offset = Number(options.cursor ?? 0);
			const end = offset + (options.limit ?? 100);
			return { customers: rows.slice(offset, end), nextCursor: end < rows.length ? String(end) : null };
		},
		async get(id) {
			return { customer: getCustomer(id) };
		},
		async create(input) {
			write("customers.create", input);
			const now = new Date().toISOString();
			const customer: Customer = {
				customerId: "customer-" + (state.customers.length + 1),
				userId: null,
				identityStatus: "unlinked",
				customerOrigin: "manual",
				status: "active",
				displayName: input.displayName,
				phoneNumber: input.phoneNumber ?? null,
				contactEmail: input.contactEmail ?? null,
				metadata: input.metadata ?? {},
				createdAt: now,
				updatedAt: now,
			};
			state.customers.push(customer);
			return { customer };
		},
		async update(input) {
			write("customers.update", input);
			return changeCustomer(input.customerId, { displayName: input.displayName, phoneNumber: input.phoneNumber, contactEmail: input.contactEmail });
		},
		async deactivate(id) {
			write("customers.deactivate", id);
			return changeCustomer(id, { status: "inactive" });
		},
		async delete(id) {
			write("customers.delete", id);
			const customer = getCustomer(id);
			state.customers = state.customers.filter((row) => row.customerId !== id);
			return { customer: { ...customer, status: "deleted", deletedAt: new Date().toISOString() } };
		},
		async reactivate(id) {
			write("customers.reactivate", id);
			return changeCustomer(id, { status: "active" });
		},
	};
	function registrationRows(options: { classId?: string; customerId?: string; range?: { start: string; end: string } }, status?: string) {
		return state.registrations
			.filter(
				(row) =>
					(!status || row.registrationStatus === status) &&
					(!options.customerId || row.customerId === options.customerId) &&
					(!options.classId || row.classId === options.classId) &&
					(!options.range || (row.createdAt >= options.range.start && row.createdAt < options.range.end)),
			)
			.toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
			.slice(0, 1000);
	}
	function refuse(message: string, code = "bad_request"): never {
		throw Object.assign(new Error(message), { code });
	}
	function approve(row: ManagementRegistrationSummary) {
		const lesson = state.classes.find((item) => item.id === row.classId)!;
		if (registrationRows({ classId: row.classId }, "approved").length >= lesson.capacity) refuse("class_capacity_full");
		if (lesson.lifecycle_status !== "created" || lesson.status !== "published") refuse("class_not_registerable");
		if (row.registrationStatus !== "pending" && row.registrationStatus !== "rejected") refuse("registration_not_pending");
		row.status = row.registrationStatus = "approved";
		row.approvedAt = row.updatedAt = new Date().toISOString();
		return { registration: row };
	}
	const registrations: Management["registrations"] = {
		async listPending(options = {}) {
			return { registrations: registrationRows(options, "pending") };
		},
		async listRegistered(options = {}) {
			return { registrations: registrationRows(options, "approved") };
		},
		async approve(id) {
			write("registrations.approve", id);
			return approve(state.registrations.find((row) => row.id === id)!);
		},
		async reject(id) {
			write("registrations.reject", id);
			const row = state.registrations.find((row) => row.id === id)!;
			if (row.registrationStatus !== "pending") refuse("registration_not_pending");
			row.status = row.registrationStatus = "rejected";
			row.updatedAt = new Date().toISOString();
			return { registration: row };
		},
		async registerCustomer(input) {
			write("registrations.registerCustomer", input);
			const customer = getCustomer(input.customerId);
			if (customer.status !== "active") refuse("customer_inactive", "customer_inactive");
			if (registrationRows(input).some((row) => row.registrationStatus === "approved" || row.registrationStatus === "pending"))
				refuse("already_registered", "conflict");
			const row = registrationOf({
				classId: input.classId,
				customerId: input.customerId,
				id: "registration-" + (state.registrations.length + 1),
				registrationOrigin: "manager",
				customer: {
					id: customer.customerId,
					userId: customer.userId,
					status: customer.status,
					displayName: customer.displayName,
					contactEmail: customer.contactEmail,
					phoneNumber: customer.phoneNumber,
				},
			});
			const result = approve(row);
			state.registrations.push(row);
			return result;
		},
		async deregisterCustomer(input) {
			write("registrations.deregisterCustomer", input);
			const row = registrationRows(input, "approved")[0]!;
			row.registrationStatus = "cancelled";
			row.status = "rejected";
			row.cancelledAt = row.updatedAt = new Date().toISOString();
			return { registration: row };
		},
		async listHistory(options = {}) {
			return {
				registrations: registrationRows(options).filter((row) => row.registrationStatus === "rejected" || row.registrationStatus === "cancelled"),
			};
		},
	};
	function participant(classId: string, fields: Partial<ClassParticipant>): ClassParticipant {
		const now = new Date().toISOString();
		return {
			id: "participant-" + (state.participants.length + 1),
			class_id: classId,
			participant_kind: "registered",
			customer_id: null,
			user_id: null,
			registration_id: null,
			trial_name: null,
			trial_contact: null,
			attendance_status: "absent",
			created_at: now,
			updated_at: now,
			...fields,
		};
	}
	function requireInProgress(classId: string) {
		if (state.classes.find((row) => row.id === classId)?.lifecycle_status !== "in_progress") refuse("class_attendance_not_started");
	}
	const attendance: Pick<Management["attendance"], "listForClass" | "start" | "updateParticipant" | "addCustomerWalkIn" | "addTrial" | "complete"> = {
		async listForClass(classId) {
			return { participants: state.participants.filter((row) => row.class_id === classId).map((row) => ({ ...row })) };
		},
		async start(classId, input) {
			write("attendance.start", { classId, ...input });
			const lesson = state.classes.find((row) => row.id === classId)!;
			if (lesson.lifecycle_status !== "created" && lesson.lifecycle_status !== "in_progress") refuse("class_lifecycle_not_startable");
			for (const row of state.participants.filter((row) => row.class_id === classId)) row.attendance_status = input?.defaultAttendanceStatus ?? "absent";
			for (const row of registrationRows({ classId }, "approved")) {
				if (!state.participants.some((person) => person.registration_id === row.id))
					state.participants.push(
						participant(classId, {
							registration_id: row.id,
							customer_id: row.customerId,
							user_id: row.userId,
							attendance_status: input?.defaultAttendanceStatus ?? "absent",
						}),
					);
			}
			return change(classId, { lifecycle_status: "in_progress", registration_open: false });
		},
		async updateParticipant(id, input) {
			write("attendance.updateParticipant", { id, ...input });
			const row = state.participants.find((person) => person.id === id)!;
			row.attendance_status = input.attendanceStatus;
			return { participant: { ...row } };
		},
		async addCustomerWalkIn(classId, input) {
			write("attendance.addCustomerWalkIn", { classId, ...input });
			requireInProgress(classId);
			if (
				registrationRows({ classId, customerId: input.customerId }).some(
					(row) => row.registrationStatus === "approved" || row.registrationStatus === "pending",
				)
			)
				refuse("walk_in_has_live_registration");
			const row = participant(classId, {
				participant_kind: "walk_in",
				customer_id: input.customerId,
				attendance_status: input.attendanceStatus ?? "present",
			});
			state.participants.push(row);
			return { participant: row };
		},
		async addTrial(classId, input) {
			write("attendance.addTrial", { classId, ...input });
			requireInProgress(classId);
			const row = participant(classId, {
				participant_kind: "trial",
				trial_name: input.name,
				trial_contact: input.contact ?? null,
				attendance_status: "present",
			});
			state.participants.push(row);
			return { participant: row };
		},
		async complete(classId) {
			write("attendance.complete", classId);
			requireInProgress(classId);
			return change(classId, { lifecycle_status: "completed" });
		},
	};
	const classes: Pick<Management["classes"], "list" | "get" | "create" | "update" | "publish" | "draft" | "cancel" | "delete"> = {
		async get(id) {
			const lesson = state.classes.find((row) => row.id === id)!;
			return { class: { ...lesson, registeredUsersCount: registrationRows({ classId: id }, "approved").length } };
		},
		async list(options) {
			const { start, end } = options!.range!;
			return {
				classes: state.classes
					.filter((lesson) => Date.parse(lesson.starts_at) >= Date.parse(start) && Date.parse(lesson.starts_at) < Date.parse(end))
					.map((lesson) => ({ ...lesson, registeredUsersCount: registrationRows({ classId: lesson.id }, "approved").length })),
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
			const now = new Date().toISOString();
			for (const row of registrationRows({ classId }).filter((row) => row.registrationStatus === "pending" || row.registrationStatus === "approved")) {
				row.registrationStatus = "cancelled";
				row.status = "rejected";
				row.cancelledAt = row.updatedAt = now;
			}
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
	function dates(rule: Rule, from: string, through: string) {
		const occurrences: Answer<"preview">["occurrences"] = [];
		for (let date = rule.starts_on; date <= (rule.ends_on && rule.ends_on < through ? rule.ends_on : through); date = addDays(date, 1)) {
			if (date < from || !rule.weekdays.includes(weekdayOf(date))) continue;
			const starts_at = fromIsrael(date, rule.start_time.slice(0, 5));
			occurrences.push({
				date,
				skipped: state.occurrences.some((item) => item.date === date && item.skipped),
				starts_at,
				ends_at: new Date(Date.parse(starts_at) + rule.duration_minutes * 60_000).toISOString(),
				local_start: rule.start_time,
				timezone: rule.timezone,
			});
		}
		return occurrences;
	}
	function generate(rule: Rule, count: number) {
		const through = rule.ends_on ?? `${Number(rule.starts_on.slice(0, 4)) + 1}${rule.starts_on.slice(4)}`;
		let created_count = 0;
		let existing_count = 0;
		let skipped_count = 0;
		for (const occurrence of dates(rule, rule.starts_on, through).slice(0, count)) {
			if (occurrence.skipped) skipped_count++;
			else if (
				state.classes.some(
					(lesson) => lesson.schedule_id === rule.id && lesson.generated_for_date === occurrence.date && lesson.starts_at === occurrence.starts_at,
				)
			)
				existing_count++;
			else {
				state.classes.push(
					lessonOf({
						id: `generated-${rule.id}-${occurrence.date}`,
						schedule_id: rule.id,
						generated_for_date: occurrence.date,
						starts_at: occurrence.starts_at,
						ends_at: occurrence.ends_at,
					}),
				);
				created_count++;
			}
		}
		return { created_count, existing_count, skipped_count };
	}
	const schedules: Pick<Management["schedules"], "list" | "preview" | "create" | "update" | "generate" | "pause" | "delete" | "skipDate" | "unskipDate"> = {
		async list() {
			return { schedules: [...state.schedules] };
		},
		async preview(input) {
			return {
				occurrences: dates(
					state.schedules.find((rule) => rule.id === input.scheduleId)!,
					input.from,
					input.through,
				),
			};
		},
		async create(input) {
			write("schedules.create", input);
			const schedule = ruleOf({
				id: `schedule-${state.schedules.length + 1}`,
				template_id: input.templateId,
				name: input.name,
				status: input.status,
				recurrence_type: input.recurrenceType,
				weekdays: input.weekdays,
				starts_on: input.startsOn,
				ends_on: input.endsOn ?? null,
				start_time: input.startTime,
				duration_minutes: input.durationMinutes,
				timezone: input.timezone,
			});
			state.schedules.push(schedule);
			const generation = schedule.status === "active" ? generate(schedule, input.generationCount ?? 8) : null;
			return { schedule, generation } as Answer<"create">;
		},
		async update(input) {
			write("schedules.update", input);
			const schedule = state.schedules.find((rule) => rule.id === input.scheduleId)!;
			if (input.status) schedule.status = input.status;
			const generation = schedule.status === "active" ? generate(schedule, input.generationCount ?? 8) : null;
			return { schedule, generation } as Answer<"update">;
		},
		async generate(input) {
			write("schedules.generate", input);
			return generate(
				state.schedules.find((rule) => rule.id === input.scheduleId)!,
				input.generationCount,
			);
		},
		async pause(scheduleId) {
			write("schedules.pause", scheduleId);
			const schedule = state.schedules.find((rule) => rule.id === scheduleId)!;
			schedule.status = "paused";
			return { schedule };
		},
		delete: (scheduleId) => noted<Answer<"delete">>("schedules.delete", scheduleId),
		async skipDate(input) {
			write("schedules.skipDate", input);
			state.occurrences.push({ date: input.date, skipped: true });
			return {} as Answer<"skipDate">;
		},
		async unskipDate(input) {
			write("schedules.unskipDate", input);
			state.occurrences = state.occurrences.filter((occurrence) => occurrence.date !== input.date);
			return {} as Answer<"unskipDate">;
		},
	};

	type Documents = Management["productDocuments"];
	const productDocuments: Pick<Documents, "getDraft" | "saveDraft" | "publishDraft" | "listVersions" | "getVersion"> = {
		async getDraft(type, options) {
			const key = `${type}:${options.locale}`;
			return { draft: state.drafts[key] ?? null, active_version_id: state.published[key] ?? null } as Awaited<ReturnType<Documents["getDraft"]>>;
		},
		async saveDraft(input) {
			write("documents.saveDraft", input);
			const key = `${input.documentType}:${input.locale}`;
			const draft = { revision: (input.expectedRevision ?? 0) + 1, title: input.title, content_markdown: input.contentMarkdown, effective_at: null };
			state.drafts[key] = draft;
			return { draft } as unknown as Awaited<ReturnType<Documents["saveDraft"]>>;
		},
		async publishDraft(input) {
			write("documents.publishDraft", input);
			delete state.drafts[`${input.documentType}:${input.locale}`];
			return {} as Awaited<ReturnType<Documents["publishDraft"]>>;
		},
		async listVersions(type, options) {
			const id = state.published[`${type}:${options.locale}`];
			const versions = id ? [{ id, version: 1, is_active: true, published_at: "2026-12-01T10:00:00Z" }] : [];
			return { versions, active_version_id: id ?? null } as unknown as Awaited<ReturnType<Documents["listVersions"]>>;
		},
		async getVersion() {
			return { version: { title: "Published title", content_markdown: "Published text" } } as Awaited<ReturnType<Documents["getVersion"]>>;
		},
	};
	let cutoff = 12;
	const product: Pick<Management["product"], "getCancellationPolicy" | "updateCancellationPolicy"> = {
		async getCancellationPolicy() {
			return { registration_cancellation_cutoff_hours: cutoff };
		},
		async updateCancellationPolicy(input) {
			write("product.updateCancellationPolicy", input);
			cutoff = input.registrationCancellationCutoffHours;
			return { registration_cancellation_cutoff_hours: cutoff };
		},
	};
	const teamRoles: Pick<Management["users"]["roles"], "listAssignable" | "assign"> = {
		async listAssignable() {
			return { roles: state.teamRoles };
		},
		async assign(input) {
			write("users.roles.assign", input);
			const role = state.teamRoles.find((role) => role.id === input.roleId)!;
			const user = state.users.find((user) => user.user_id === input.userId)!;
			user.role = role.key;
			return { assignment: { user_id: user.user_id, role_id: role.id, role_key: role.key, status: "active" } };
		},
	};
	const users = {
		async list() {
			return { users: state.users.map((user) => ({ status: "active", ...user })) } as unknown as Awaited<ReturnType<Management["users"]["list"]>>;
		},
		roles: teamRoles,
	};

	const memberships: Pick<Management["memberships"], "listTypes" | "createType" | "updateType" | "deactivateType" | "listCustomerGrants" | "setForCustomer" | "adjustStock" | "revoke" | "listLedger"> = {
		async listTypes() { return { membership_types: [...state.membershipTypes] }; },
		async listCustomerGrants(customerId) { return { membership_grants: state.membershipGrants.filter((card) => card.customer_id === customerId) }; },
		async listLedger() { return { membership_ledger: state.membershipLedger }; },
		async setForCustomer(input) {
			write("memberships.setForCustomer", input);
			const type = state.membershipTypes.find((row) => row.id === input.membershipTypeId)!;
			const old = state.membershipGrants.find((card) => card.customer_id === input.customerId && card.status === "active");
			if (old) old.status = "replaced";
			const now = new Date().toISOString();
			const membership_grant: MembershipGrant = { id: "grant-" + (state.membershipGrants.length + 1), customer_id: input.customerId, user_id: null, membership_type_id: type.id, mode: type.mode, valid_from: input.validFrom ?? now, valid_until: input.validUntil ?? null, total_stock: type.default_stock, remaining_stock: type.default_stock, status: "active", created_at: now, updated_at: now };
			state.membershipGrants.push(membership_grant);
			return { membership_grant };
		},
		async adjustStock(input) {
			write("memberships.adjustStock", input);
			const membership_grant = state.membershipGrants.find((card) => card.id === input.membershipGrantId)!;
			membership_grant.remaining_stock = membership_grant.remaining_stock! + input.stockDelta;
			return { membership_grant };
		},
		async revoke(id) {
			write("memberships.revoke", id);
			const membership_grant = state.membershipGrants.find((card) => card.id === id)!;
			membership_grant.status = "revoked";
			return { membership_grant };
		},
		async createType(input) {
			write("memberships.createType", input);
			const now = new Date().toISOString();
			const membership_type: MembershipType = { id: "type-" + (state.membershipTypes.length + 1), name: input.name, mode: input.mode, renewal: input.renewal ?? "none", template_id: input.templateId ?? null, default_stock: input.defaultStock ?? null, default_duration_days: input.defaultDurationDays ?? null, status: "active", created_at: now, updated_at: now };
			state.membershipTypes.push(membership_type);
			return { membership_type };
		},
		async updateType(input) {
			write("memberships.updateType", input);
			const membership_type = state.membershipTypes.find((type) => type.id === input.membershipTypeId)!;
			Object.assign(membership_type, { name: input.name, renewal: input.renewal, template_id: input.templateId, default_stock: input.defaultStock, default_duration_days: input.defaultDurationDays });
			return { membership_type };
		},
		async deactivateType(id) {
			write("memberships.deactivateType", id);
			const membership_type = state.membershipTypes.find((type) => type.id === id)!;
			membership_type.status = "inactive";
			return { membership_type };
		},
	};
	return { classes, templates, schedules, productDocuments, product, users, customers, registrations, attendance, memberships };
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
		recurrence_type: "weekly",
		timezone: "Asia/Jerusalem",
		weekdays: [0],
		starts_on: "2099-01-04",
		ends_on: null,
		start_time: "18:30:00",
		duration_minutes: 75,
		...fields,
	} as Rule;
}

export function registrationOf(overrides: Partial<ManagementRegistrationSummary> = {}): ManagementRegistrationSummary {
	const now = new Date().toISOString();
	return {
		id: "registration",
		classId: "class",
		customerId: "customer",
		userId: null,
		status: "pending",
		registrationStatus: "pending",
		createdAt: now,
		updatedAt: now,
		membershipGrantId: null,
		stockConsumed: 0,
		approvedAt: null,
		cancelledAt: null,
		cancelledByUserId: null,
		initiatedByUserId: null,
		approvedByUserId: null,
		registrationOrigin: "self",
		user: null,
		...overrides,
	};
}
