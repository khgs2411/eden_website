import { getCustomerName } from "../customers/customer-name";
import { useProductContext, type ClassParticipant, type Customer } from "@class-kit/react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toIsrael } from "@/lib/israel-time";
import { buttonClass } from "../button";
import { CustomerList } from "../customers/customer-list";
import { ConsoleDialog } from "../dialog";
import { FailureLine } from "../failure-line";
import { TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { Problem } from "../failure";
import { Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { useAction } from "../use-action";
import { useLoad } from "../use-load";
import { usePendingCountRefresh } from "../requests/pending-count";
import type { Lesson } from "./class-model";

function canOpen(lesson: Lesson, now: number) {
	return (
		lesson.status === "published" &&
		lesson.lifecycle_status === "created" &&
		toIsrael(lesson.starts_at).date <= toIsrael(now).date &&
		now >= Date.parse(lesson.starts_at) - lesson.registration_cancellation_cutoff_hours * 3600000
	);
}

type AttendanceRow = ClassParticipant & { name: string };

function Mark({ row, onChanged }: { row: AttendanceRow; onChanged: () => Promise<unknown> }) {
	const { t } = useTranslation("manager");
	const { client } = useProductContext();
	const { busy, failure, run } = useAction();
	const [pending, setPending] = useState<boolean | null>(null);
	const marked = row.attendance_status === "present";
	return (
		<div>
			<label className="flex min-h-10 items-center gap-2">
				<input
					type="checkbox"
					className="size-4.5 accent-accent-foreground"
					checked={pending ?? marked}
					disabled={busy}
					onChange={(event) => {
						const checked = event.target.checked;
						void run(async () => {
							setPending(checked);
							try {
								await client!.management.attendance.updateParticipant(row.id, {
									participantId: row.id,
									attendanceStatus: checked ? "present" : "absent",
								});
								await onChanged();
							} finally {
								setPending(null);
							}
						});
					}}
				/>
				{t("attendance.present")}
			</label>
			<FailureLine failure={failure} />
		</div>
	);
}

export function Attendance({ lesson, onChanged }: { lesson: Lesson; onChanged: () => Promise<unknown> }) {
	const { t } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management;
	const refreshPending = usePendingCountRefresh();
	const [now, setNow] = useState(Date.now);
	useEffect(() => {
		const timer = window.setInterval(() => setNow(Date.now()), 60_000);
		return () => window.clearInterval(timer);
	}, []);
	const [started, setStarted] = useState(false);
	const [finished, setFinished] = useState(false);
	const [dialog, setDialog] = useState<"walkIn" | "trial" | "finish" | null>(null);
	const action = useAction();
	const open = lesson.lifecycle_status === "in_progress" || started;
	const done = lesson.lifecycle_status === "completed" || finished;
	const canReadCustomers = capabilities.permissions.includes("customers.read");
	const load = useCallback(async () => {
		if (!open && !done) return [];
		const { participants } = await api.attendance.listForClass(lesson.id);
		const customers = canReadCustomers
			? await Promise.all(
					[...new Set(participants.flatMap((row) => (row.customer_id ? [row.customer_id] : [])))].map((id) =>
						api.customers.get(id).then((response) => response.customer).catch((error: unknown) => {
							if ((error as { code?: string } | null)?.code === "not_found") return null;
							throw error;
						}),
					),
				)
			: [];
		return participants.map((row) => ({
			...row,
			name: row.trial_name ?? (getCustomerName(customers.find((customer) => customer?.customerId === row.customer_id)) || t("attendance.customerUnavailable")),
		}));
	}, [api, lesson.id, open, done, canReadCustomers, t]);
	const { data, failure, refresh, retry } = useLoad(load);
	const changed = async () => {
		await Promise.all([refresh(), onChanged(), refreshPending()]);
	};
	const pick = (customer: Customer) =>
		action.run(async () => {
			await api.attendance.addCustomerWalkIn(lesson.id, { customerId: customer.customerId, attendanceStatus: "present" });
			setDialog(null);
			await changed();
		});
	if (!open && !done)
		return canOpen(lesson, now) ? (
			<div>
				<button
					type="button"
					className={buttonClass("go")}
					disabled={action.busy}
					onClick={() =>
						void action.run(async () => {
							const latest = await api.classes.get(lesson.id);
							if (latest.class.lifecycle_status !== "created") {
								await onChanged();
								return;
							}
							if (!canOpen(latest.class, Date.now())) throw new Problem("attendance.notStartable");
							await api.attendance.start(lesson.id, { defaultAttendanceStatus: "absent" });
							setStarted(true);
							await Promise.all([onChanged(), refreshPending()]);
						})
					}>
					{t("attendance.open")}
				</button>
				<FailureLine failure={action.failure} />
			</div>
		) : null;
	return (
		<section className="w-full">
			<h3 className="font-display text-xl font-bold">{t("attendance.title")}</h3>
			{!done && (
				<div className="my-3 flex flex-wrap gap-2">
					<button type="button" className={buttonClass("go")} onClick={() => setDialog("finish")}>
						{t("attendance.finish")}
					</button>
					{canReadCustomers && (
						<button type="button" className={buttonClass()} onClick={() => setDialog("walkIn")}>
							{t("attendance.walkIn")}
						</button>
					)}
					<button type="button" className={buttonClass()} onClick={() => setDialog("trial")}>
						{t("attendance.trial")}
					</button>
				</div>
			)}
			{failure && <Failed message={t(failure)} onRetry={retry} />}
			{!data && !failure && <Loading />}
			{data && !data.length && <p className="text-muted-foreground">{t("attendance.empty")}</p>}
			{data && !!data.length && (
				<Table
					rows={data}
					columns={[
						{
							key: "name",
							label: t("fields.name"),
							cell: (row) => (
								<>
									{row.name}
									{row.participant_kind === "trial" && <div className="text-sm text-muted-foreground">{t("attendance.trial")}</div>}
								</>
							),
						},
						{ key: "mark", label: t("attendance.title"), cell: (row) => <Mark row={row} onChanged={refresh} /> },
					]}
				/>
			)}
			{dialog === "walkIn" && (
				<ConsoleDialog title={t("attendance.walkIn")} onClose={() => !action.busy && setDialog(null)}>
					<FailureLine failure={action.failure} />
					<CustomerList
						activeOnly
						onSelect={(customer) => {
							if (!action.busy) void pick(customer);
						}}
					/>
				</ConsoleDialog>
			)}
			{dialog === "trial" && (
				<FormDialog
					title={t("attendance.trial")}
					submit="save"
					onClose={() => setDialog(null)}
					onSubmit={async (form) => {
						const name = String(form.get("name")).trim();
						if (!name) throw new Problem("customers.nameRequired");
						await api.attendance.addTrial(lesson.id, { name, contact: String(form.get("contact")).trim() || null });
						await changed();
						return t("customers.saved");
					}}>
					<TextField label={t("fields.name")} name="name" required />
					<TextField label={t("attendance.contact")} name="contact" />
				</FormDialog>
			)}
			{dialog === "finish" && (
				<FormDialog
					title={t("attendance.finish")}
					text={t("attendance.finishText")}
					submit="attendance.finish"
					onClose={() => setDialog(null)}
					onSubmit={async () => {
						await api.attendance.complete(lesson.id);
						setFinished(true);
						await changed();
						return t("attendance.finished");
					}}
				/>
			)}
		</section>
	);
}
