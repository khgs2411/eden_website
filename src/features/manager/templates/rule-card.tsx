// One weekly time: its next dates, and what can be done with it.
import { useProductContext } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { addDays, addMinutes, israelToday } from "@/lib/israel-time";
import { cn } from "@/lib/utils";
import { buttonClass } from "../button";
import { everyClass } from "../classes/class-model";
import { dayMonth, dayName, fullDate } from "../dates";
import { FailureLine } from "../failure-line";
import { TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { Failed, Loading } from "../screen-state";
import { Tag } from "../tag";
import { useAction } from "../use-action";
import { useLoad } from "../use-load";
import { useToast } from "../use-toast";
import { MOST_AT_ONCE } from "./rule-form";
import { startOf, type Rule } from "./template-model";

// Eight weeks ahead, and the first dates of them.
const LOOK_AHEAD_DAYS = 55;
const DATES_SHOWN = 8;
const DEFAULT_MORE = 4;

export function RuleCard({ rule, onChanged }: { rule: Rule; onChanged: () => Promise<unknown> }) {
	const { t, i18n } = useTranslation("manager");
	const api = useProductContext().client!.management;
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
	const setPaused = () =>
		run(async () => {
			if (paused) await api.schedules.update({ scheduleId: rule.id, status: "active" });
			else await api.schedules.pause(rule.id);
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
				<button type="button" className={buttonClass("bad")} disabled={!data} onClick={() => setDialog("delete")}>
					{t("weekly.delete")}
				</button>
			</div>
			<FailureLine failure={failure} />
			{dialog === "generate" && (
				<FormDialog
					title={t("weekly.generate")}
					text={t("weekly.generateText")}
					submit="weekly.create"
					onClose={close}
					onSubmit={async (form) => {
						const made = await api.schedules.generate({ scheduleId: rule.id, generationCount: Number(form.get("count")) });
						await refresh();
						return t("weekly.made", { n: made.created_count });
					}}>
					<TextField label={t("weekly.howMany")} name="count" wide type="number" min={1} max={MOST_AT_ONCE} required defaultValue={DEFAULT_MORE} />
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
