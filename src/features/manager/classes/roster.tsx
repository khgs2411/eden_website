import { RegistrationCard } from "../cards/registration-card";
import { useToast } from "../use-toast";
import { useProductContext, type Customer } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { toIsrael } from "@/lib/israel-time";
import { buttonClass } from "../button";
import { dayMonth } from "../dates";
import { ConsoleDialog } from "../dialog";
import { CustomerList } from "../customers/customer-list";
import { FailureLine } from "../failure-line";
import { Problem } from "../failure";
import { Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { useAction } from "../use-action";
import { useLoad } from "../use-load";
import { RegistrationActions, RegistrationName } from "../requests/registration-actions";
import { type Lesson } from "./class-model";

export function Roster({ lesson, onChanged }: { lesson: Lesson; onChanged: () => Promise<unknown> }) {
	const { t, i18n } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management.registrations;
	const toast = useToast();
	const cancelled = lesson.lifecycle_status === "cancelled";
	const editable = lesson.lifecycle_status === "created" && lesson.status === "published" && lesson.temporal_status === "upcoming";
	const load = useCallback(async () => {
		const options = { classId: lesson.id };
		if (cancelled) {
			const { registrations } = await api.listHistory(options);
			const cancelledAt = registrations
				.filter((row) => row.registrationStatus === "cancelled" && row.cancelledAt)
				.map((row) => row.cancelledAt!)
				.sort()
				.at(-1);
			return {
				waiting: [],
				registered: registrations.filter((row) => row.registrationStatus === "cancelled" && row.approvedAt && row.cancelledAt === cancelledAt),
			};
		}
		const [waiting, registered] = await Promise.all([api.listPending(options), api.listRegistered(options)]);
		return { waiting: waiting.registrations, registered: registered.registrations };
	}, [api, lesson.id, cancelled]);
	const { data, failure, refresh, retry } = useLoad(load);
	const [picker, setPicker] = useState(false);
	const action = useAction();
	const changed = async () => {
		await Promise.all([refresh(), onChanged()]);
	};
	const pick = (customer: Customer) =>
		action.run(async () => {
			try {
				const { registration } = await api.registerCustomer({ classId: lesson.id, customerId: customer.customerId });
				toast(t(registration.stockConsumed > 0 ? "customerCard.taken" : "customerCard.noChange"));
			} catch (error) {
				if ((error as { code?: string } | null)?.code === "conflict") throw new Problem("requests.alreadyRegistered");
				throw error;
			}
			setPicker(false);
			await changed();
		});
	return (
		<section className="w-full">
			{!data && !failure && <Loading />}
			{failure && <Failed message={t(failure)} onRetry={retry} />}
			{data && (
				<>
					{!!data.waiting.length && (
						<>
							<h3 className="font-display text-xl font-bold">{t("requests.waiting")}</h3>
							<Table
								rows={data.waiting}
								columns={[
									{ key: "name", label: t("fields.name"), cell: (row) => <><RegistrationName row={row} />{capabilities.permissions.includes("memberships.read") && <RegistrationCard key={row.updatedAt} row={row} templateId={lesson.template_id} />}</> },
									{ key: "actions", label: "", cell: (row) => editable && <RegistrationActions row={row} onChanged={changed} /> },
								]}
							/>
						</>
					)}
					<div className="mt-4 flex flex-wrap items-center justify-between gap-2">
						<h3 className="font-display text-xl font-bold">{t("requests.registered")}</h3>
						{editable && data.registered.length < lesson.capacity && capabilities.permissions.includes("customers.read") && (
							<button type="button" className={buttonClass()} onClick={() => setPicker(true)}>
								{t("requests.add")}
							</button>
						)}
					</div>
					{!data.registered.length && <p className="text-muted-foreground">{t("requests.noRegistered")}</p>}
					{!!data.registered.length && (
						<Table
							rows={data.registered}
							columns={[
								{ key: "name", label: t("fields.name"), cell: (row) => <><RegistrationName row={row} />{capabilities.permissions.includes("memberships.read") && <RegistrationCard key={row.updatedAt} row={row} templateId={lesson.template_id} />}</> },
								{
									key: "actions",
									label: "",
									cell: (row) =>
										editable ? (
											<RegistrationActions row={row} remove className={lesson.name} onChanged={changed} />
										) : cancelled && row.customer?.phoneNumber ? (
											<a
												target="_blank"
												rel="noreferrer"
												className={buttonClass()}
												href={`https://wa.me/${row.customer.phoneNumber.replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "972")}?text=${encodeURIComponent(t("requests.cancelMessage", { name: lesson.name, date: dayMonth(toIsrael(lesson.starts_at).date, i18n.resolvedLanguage!), time: toIsrael(lesson.starts_at).time }))}`}>
												{t("requests.whatsapp")}
											</a>
										) : cancelled ? (
											(row.customer?.contactEmail ?? row.user?.email)
										) : null,
								},
							]}
						/>
					)}
				</>
			)}
			{picker && (
				<ConsoleDialog title={t("requests.add")} onClose={() => !action.busy && setPicker(false)}>
					<FailureLine failure={action.failure} />
					<CustomerList
						activeOnly
						onSelect={(customer) => {
							if (!action.busy) void pick(customer);
						}}
					/>
				</ConsoleDialog>
			)}
		</section>
	);
}
