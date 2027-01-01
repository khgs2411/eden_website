// The new weekly time dialog.
import { useProductContext, type ClassTemplate } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { israelToday, ISRAEL_ZONE } from "@/lib/israel-time";
import { dayName } from "../dates";
import { Problem } from "../failure";
import { TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { lengthOf } from "./template-model";

// What the approved mockup offers.
const DEFAULT_START = "18:30";
const DEFAULT_COUNT = 4;
/** The most ClassKit creates in one go. */
export const MOST_AT_ONCE = 52;

const DAYS = [0, 1, 2, 3, 4, 5, 6];

export function RuleForm({ template, onSaved, onClose }: { template: ClassTemplate; onSaved: () => Promise<unknown>; onClose: () => void }) {
	const { t, i18n } = useTranslation("manager");
	const api = useProductContext().client!.management.schedules;
	const language = i18n.resolvedLanguage!;

	async function save(data: FormData) {
		const weekdays = DAYS.filter((day) => data.has(`d${day}`));
		if (!weekdays.length) throw new Problem("errors.noDay");
		const from = String(data.get("from"));
		const to = String(data.get("to"));
		if (to && to < from) throw new Problem("errors.lastBeforeFirst");
		const { generation } = await api.create({
			templateId: template.id,
			name: template.name,
			status: "active",
			recurrenceType: "weekly",
			weekdays,
			startsOn: from,
			endsOn: to || null,
			startTime: String(data.get("start")),
			durationMinutes: Number(data.get("minutes")),
			timezone: ISRAEL_ZONE,
			generationCount: Number(data.get("count")),
		});
		await onSaved();
		return t("weekly.made", { n: generation?.created_count ?? 0 });
	}

	return (
		<FormDialog title={t("weekly.new")} text={t("weekly.newText", { name: template.name })} submit="weekly.create" onSubmit={save} onClose={onClose}>
			<fieldset className="sm:col-span-2">
				<legend className="text-sm font-semibold">{t("weekly.days")}</legend>
				<div className="mt-1.5 flex flex-wrap gap-1.5">
					{DAYS.map((day) => (
						<label key={day} className="cursor-pointer">
							<input type="checkbox" name={`d${day}`} aria-label={dayName(day, language, "long")} className="peer sr-only" />
							<span className="grid min-h-11 min-w-11 place-items-center rounded border border-foreground/40 px-2 peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-accent-foreground">
								{dayName(day, language)}
							</span>
						</label>
					))}
				</div>
			</fieldset>
			<TextField label={t("weekly.start")} name="start" type="time" required defaultValue={DEFAULT_START} />
			<TextField label={t("fields.length")} name="minutes" type="number" min={1} max={1440} required defaultValue={lengthOf(template)} />
			<TextField label={t("weekly.from")} name="from" type="date" required defaultValue={israelToday()} />
			<TextField label={t("weekly.to")} name="to" type="date" />
			<TextField label={t("weekly.count")} name="count" wide type="number" min={1} max={MOST_AT_ONCE} required defaultValue={DEFAULT_COUNT} />
		</FormDialog>
	);
}
