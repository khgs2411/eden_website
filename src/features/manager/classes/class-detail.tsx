// One class and what can be done with it.
import { useProductContext } from "@class-kit/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toIsrael } from "@/lib/israel-time";
import { buttonClass } from "../button";
import { dayMonth, weekday } from "../dates";
import { FailureLine } from "../failure-line";
import { Check, TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { usePendingCountRefresh } from "../requests/pending-count";
import { useAction } from "../use-action";
import { useToast } from "../use-toast";
import { ClassForm } from "./class-form";
import { isOpen, stateOf, type Lesson } from "./class-model";
import { Attendance } from "./attendance";
import { Roster } from "./roster";
import { ClassTag } from "./class-tag";

type Dialog = "edit" | "cancel" | "delete" | null;

export function ClassDetail({ lesson, onChanged, onDeleted }: { lesson: Lesson; onChanged: () => Promise<unknown>; onDeleted: () => Promise<unknown> }) {
	const { t, i18n } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const { classes, schedules } = client!.management;
	const toast = useToast();
	const refreshPending = usePendingCountRefresh();
	const { busy, failure, run } = useAction();
	const [dialog, setDialog] = useState<Dialog>(null);
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);

	const language = i18n.resolvedLanguage!;
	const starts = toIsrael(lesson.starts_at);
	const when = t("classes.when", {
		day: weekday(starts.date, language, "long"),
		date: dayMonth(starts.date, language),
		start: starts.time,
		end: toIsrael(lesson.ends_at).time,
	});
	const generated =
		capabilities.permissions.includes("schedules.manage") && lesson.schedule_id && lesson.generated_for_date
			? { scheduleId: lesson.schedule_id, date: lesson.generated_for_date }
			: null;
	const close = () => setDialog(null);
	const move = (action: () => Promise<unknown>, done: string) =>
		run(async () => {
			await action();
			toast(t(done));
			await onChanged();
		});
	const rows = [
		[t("fields.place"), lesson.location],
		[t("fields.places"), lesson.capacity],
		[t("fields.policy"), t(`policy.${lesson.registration_policy}`)],
		[t("classes.cancelReason"), stateOf(lesson) === "cancelled" ? lesson.cancellation_reason : null],
	].filter(([, value]) => value);

	return (
		<div className="grid justify-items-start gap-4">
			<h2 ref={heading} tabIndex={-1} className="font-display text-[1.8rem] leading-tight font-bold">
				{lesson.name}
			</h2>
			<p className="text-lg">{when}</p>
			<ClassTag lesson={lesson} />
			<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
				{rows.map(([label, value]) => (
					<div key={String(label)} className="contents">
						<dt className="text-muted-foreground">{label}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>
			<div className="flex flex-wrap gap-2.5">
				{stateOf(lesson) === "draft" && capabilities.permissions.includes("classes.publish") && (
					<button
						type="button"
						className={buttonClass("go")}
						disabled={busy}
						onClick={() => void move(() => classes.publish(lesson.id), "classes.published")}>
						{t("classes.publish")}
					</button>
				)}
				{isOpen(lesson) && (
					<>
						<button type="button" className={buttonClass()} disabled={busy} onClick={() => setDialog("edit")}>
							{t("edit")}
						</button>
						{stateOf(lesson) === "published" && capabilities.permissions.includes("classes.draft") && (
							<button
								type="button"
								className={buttonClass()}
								disabled={busy}
								onClick={() => void move(() => classes.draft(lesson.id), "classes.drafted")}>
								{t("classes.toDraft")}
							</button>
						)}
						{capabilities.permissions.includes("classes.cancel") && (
							<button type="button" className={buttonClass("bad")} disabled={busy} onClick={() => setDialog("cancel")}>
								{t("classes.cancel")}
							</button>
						)}
					</>
				)}
				{stateOf(lesson) === "cancelled" && capabilities.permissions.includes("classes.delete") && (
					<button type="button" className={buttonClass("bad")} onClick={() => setDialog("delete")}>
						{t("deleteForever")}
					</button>
				)}
			</div>
			<FailureLine failure={failure} />
			{capabilities.permissions.includes("attendance.manage") && lesson.status === "published" && <Attendance lesson={lesson} onChanged={onChanged} />}
			{capabilities.permissions.includes("registrations.manage") &&
				(!capabilities.permissions.includes("attendance.manage") ||
					(lesson.lifecycle_status !== "in_progress" && lesson.lifecycle_status !== "completed")) && <Roster lesson={lesson} onChanged={onChanged} />}
			{dialog === "edit" && <ClassForm lesson={lesson} onSaved={onChanged} onClose={close} />}
			{dialog === "cancel" && (
				<FormDialog
					title={t("classes.cancelTitle")}
					text={`${lesson.name}, ${when}`}
					submit="classes.cancel"
					tone="bad"
					onClose={close}
					onSubmit={async (data) => {
						const reason = String(data.get("reason")).trim();
						await classes.cancel(lesson.id, { reason: reason || null, exposeReasonToUsers: data.has("show") });
						await Promise.all([onChanged(), refreshPending()]);
						return t("classes.cancelled");
					}}>
					<TextField label={t("classes.reason")} name="reason" wide />
					<Check label={t("classes.showReason")} name="show" defaultChecked />
				</FormDialog>
			)}
			{dialog === "delete" && (
				<FormDialog
					title={t("classes.deleteTitle")}
					text={generated ? `${t("classes.deleteText")} ${t("classes.deleteGenerated")}` : t("classes.deleteText")}
					submit="deleteForever"
					tone="bad"
					onClose={close}
					onSubmit={async (data) => {
						// The skip is saved first: a failure leaves the class, and it isn't generated again.
						if (generated && data.has("skip")) await schedules.skipDate(generated);
						await classes.delete(lesson.id);
						await onDeleted();
						return t("classes.deleted");
					}}>
					{generated && <Check label={t("classes.skipDate")} name="skip" defaultChecked />}
				</FormDialog>
			)}
		</div>
	);
}
