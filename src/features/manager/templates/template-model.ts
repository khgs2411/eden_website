// ClassKit templates have no length of their own: it lives in a hidden number field the template declares.
import type { ClassTemplate, CreateClassTemplateInput } from "@class-kit/react";

const LENGTH_KEY = "duration_minutes";
const DEFAULT_LENGTH = 60;

export function lengthOf(template: ClassTemplate) {
	const length = template.custom_defaults?.[LENGTH_KEY];
	return typeof length === "number" && length > 0 ? length : DEFAULT_LENGTH;
}

/** ClassKit replaces both lists whole and refuses an undeclared key, so the other fields are sent back with the length. */
export function withLength(minutes: number, template?: ClassTemplate): Pick<CreateClassTemplateInput, "customFields" | "customDefaults"> {
	const others = (template?.custom_fields ?? []).filter((field) => field.key !== LENGTH_KEY);
	return {
		customFields: [...others, { key: LENGTH_KEY, label: "Duration in minutes", type: "number", required: false, visible: false }],
		customDefaults: { ...template?.custom_defaults, [LENGTH_KEY]: minutes },
	};
}
