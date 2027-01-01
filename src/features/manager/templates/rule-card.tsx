// One weekly time: its next dates, and what can be done with it.
import { useProductContext } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { addDays, addMinutes, israelToday } from "@/lib/israel-time";
import { cn } from "@/lib/utils";
import { buttonClass } from "../button";
import { everyClass } from "../classes/class-model";
import { dayMonth, dayName, fullDate } from "../dates";
import { Problem } from "../failure";
import { FailureLine } from "../failure-line";
import { TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { Failed, Loading } from "../screen-state";
import { Tag } from "../tag";
import { useAction } from "../use-action";
import { useLoad } from "../use-load";
import { useToast } from "../use-toast";
import { MAX_GENERATION_COUNT, startOf, type Rule } from "./template-model";

// Eight weeks ahead, and the first dates of them.
const LOOK_AHEAD_DAYS = 55;
const DATES_SHOWN = 8;
const DEFAULT_MORE = 4;

export function RuleCard({ rule, onChanged }: { rule: Rule; onChanged: () => Promise<unknown> }) {
	const { t, i18n } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management;
	const toast = useToast();
	const { busy, failure, run } = useAction();
	const [dialog, setDialog] = useState<"generate" | "delete" | null>(null);

	const load = useCallback(async () => {
		const today = israelToday();
		const [{ occurrences }, { classes }] = await Promise.all([
			api.schedules.preview({ scheduleId: rule.id, from: today, through: addDays(today, LOOK_AHEAD_DAYS) }),
			api.classes.list({ range: everyClass }),
		]);
		return { dates: occurrences.slice(0, DATES_SHOWN), classes: classes.filter((lesson) => lesson.schedule_id === rule.id) };
	}, [api, rule.id]);
	const { data, failure: unread, refresh, retry } = useLoad(load);

	const language = i18n.resolvedLanguage!;
	const canDelete = capabilities.permissions.includes("schedules.delete");
	const paused = rule.status === "paused";
	const days = rule.weekdays.map((day) => dayName(day, language, "long")).join(", ");
	const close = () => setDialog(null);

	function toggle(date: string, skipped: boolean) {
		const hasClass = data!.classes.some((lesson) => lesson.generated_for_date === date && lesson.lifecycle_status !== "cancelled");
		if (!skipped && hasClass) return toast(t("weekly.hasClass"));
		void run(async () => {
			await (skipped ? api.schedules.unskipDate : api.schedules.skipDate)({ scheduleId: rule.id, date });
			toast(t(skipped ? "weekly.restored" : "weekly.skipped"));
			await refresh();
		});
	}
	async function loadGenerationDates() {
		// Even a single-weekday rule reaches its first 52 occurrences within 52 weeks.
		const [{ occurrences }, { classes }] = await Promise.all([
			api.schedules.preview({ scheduleId: rule.id, from: rule.starts_on, through: addDays(rule.starts_on, MAX_GENERATION_COUNT * 7) }),
			api.classes.list({ range: everyClass }),
		]);
		return occurrences.slice(0, MAX_GENERATION_COUNT).map((occurrence) => {
			if (occurrence.skipped) return "skipped";
			const linked = classes.filter((lesson) => lesson.schedule_id === rule.id && lesson.generated_for_date === occurrence.date);
			// ClassKit deduplicates by both generated date and actual start instant.
			if (linked.some((lesson) => Date.parse(lesson.starts_at) === Date.parse(occurrence.starts_at))) return "existing";
			return linked.length ? "moved" : "free";
		});
	}

	const setPaused = () =>
		run(async () => {
			if (paused) {
				const dates = await loadGenerationDates();
				if (dates[0] === "free" || dates[0] === "moved") throw new Problem("errors.resumeWouldGenerate");
				await api.schedules.update({ scheduleId: rule.id, status: "active", generationCount: 1 });
			} else await api.schedules.pause(rule.id);
			toast(t(paused ? "weekly.resumed" : "weekly.pausedNow"));
			await onChanged();
		});

	return (
		<article className="grid justify-items-start gap-3 border-b border-border py-4">
			<div className="flex w-full flex-wrap items-center justify-between gap-2">
				<h4 className="font-semibold">{t("weekly.line", { days, start: startOf(rule), end: addMinutes(startOf(rule), rule.duration_minutes) })}</h4>
				{paused && <Tag tone="dash">{t("templates.paused")}</Tag>}
			</div>
			<p className="text-sm text-muted-foreground">
				{rule.ends_on ? t("weekly.until", { date: fullDate(rule.ends_on, language) }) : t("weekly.noEnd")}. {t("weekly.pressToSkip")}
			</p>
			{!data && !unread && <Loading />}
			{unread && <Failed message={t(unread)} onRetry={retry} />}
			{data && (
				<div className="flex flex-wrap gap-2">
					{data.dates.map(({ date, skipped }) => (
						<button
							key={date}
							type="button"
							aria-pressed={skipped}
							className={cn(buttonClass(), skipped && "border-dashed text-muted-foreground line-through")}
							disabled={busy}
							onClick={() => toggle(date, skipped)}>
							{dayMonth(date, language)}
						</button>
					))}
				</div>
			)}
			<div className="flex flex-wrap gap-2.5">
				<button type="button" className={buttonClass()} disabled={busy || paused} onClick={() => setDialog("generate")}>
					{t("weekly.generate")}
				</button>
				<button type="button" className={buttonClass()} disabled={busy} onClick={() => void setPaused()}>
					{t(paused ? "weekly.resume" : "weekly.pause")}
				</button>
				{canDelete && (
					<button type="button" className={buttonClass("bad")} disabled={!data} onClick={() => setDialog("delete")}>
						{t("weekly.delete")}
					</button>
				)}
			</div>
			<FailureLine failure={failure} />
			{dialog === "generate" && (
				<FormDialog
					title={t("weekly.generate")}
					text={t("weekly.generateText")}
					submit="weekly.create"
					onClose={close}
					onSubmit={async (form) => {
						const count = Number(form.get("count"));
						const dates = await loadGenerationDates();
						let remaining = count;
						const index = dates.findIndex((date) => date === "free" && --remaining === 0);
						if (index < 0) throw new Problem("errors.generationLimit");
						if (dates.slice(0, index).includes("moved")) throw new Problem("errors.generationMoved");
						const made = await api.schedules.generate({ scheduleId: rule.id, generationCount: index + 1 });
						await refresh();
						return t("weekly.made", { n: made.created_count });
					}}>
					<TextField label={t("weekly.howMany")} name="count" wide type="number" min={1} max={MAX_GENERATION_COUNT} required defaultValue={DEFAULT_MORE} />
				</FormDialog>
			)}
			{dialog === "delete" && data && (
				<FormDialog
					title={t("weekly.deleteTitle")}
					text={t("weekly.deleteText", { n: data.classes.length })}
					submit="deleteForever"
					tone="bad"
					onClose={close}
					onSubmit={async () => {
						await api.schedules.delete(rule.id);
						await onChanged();
						return t("weekly.deleted");
					}}
				/>
			)}
		</article>
	);
}
