// ClassKit templates have no length of their own: it lives in a hidden number field the template declares.
import type { ClassKitClient, ClassTemplate, CreateClassTemplateInput } from "@class-kit/react";
import { CLASS_NOTE, TICKET_LINK } from "@/features/booking/class-fields";
import { dayName } from "../dates";

const LENGTH_KEY = "duration_minutes";
export const DEFAULT_LENGTH = 60;

export function lengthOf(template: ClassTemplate) {
	const length = template.custom_defaults?.[LENGTH_KEY];
	return typeof length === "number" && length > 0 ? length : DEFAULT_LENGTH;
}

/** ClassKit replaces both lists whole and refuses an undeclared key, so the other fields are sent back with the length. */
export function withTemplateFields(minutes: number, link: string, note: string, template?: ClassTemplate): Pick<CreateClassTemplateInput, "customFields" | "customDefaults"> {
	const others = (template?.custom_fields ?? []).filter((field) => ![LENGTH_KEY, TICKET_LINK, CLASS_NOTE].includes(field.key));
	const defaults: Record<string, unknown> = { ...template?.custom_defaults, [LENGTH_KEY]: minutes };
	delete defaults[TICKET_LINK];
	delete defaults[CLASS_NOTE];
	return {
		customFields: [...others, { key: LENGTH_KEY, label: "Duration in minutes", type: "number", required: false, visible: false },
			{ key: TICKET_LINK, label: "Ticket link", type: "URL", required: false, visible: true },
			{ key: CLASS_NOTE, label: "Note", type: "text", required: false, visible: true }],
		customDefaults: { ...defaults, ...(link ? { [TICKET_LINK]: link } : {}), ...(note ? { [CLASS_NOTE]: note } : {}) },
	};
}

/** ClassKit considers at most this many occurrences from the first date. */
export const MAX_GENERATION_COUNT = 52;

export type Rule = Awaited<ReturnType<ClassKitClient["management"]["schedules"]["list"]>>["schedules"][number];

export const shownRules = (rules: Rule[]) => rules.filter((rule) => rule.status !== "archived");

/** ClassKit may send a time with its seconds. */
export const startOf = (rule: Rule) => rule.start_time.slice(0, 5);

export const ruleSummary = (rule: Rule, language: string) => `${rule.weekdays.map((day) => dayName(day, language)).join(", ")} ${startOf(rule)}`;
