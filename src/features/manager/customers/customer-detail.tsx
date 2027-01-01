import { CustomerCard } from "../cards/customer-card";
import { getCustomerName } from "./customer-name";
import { useProductContext, type Customer } from "@class-kit/react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toIsrael } from "@/lib/israel-time";
import { dayMonth } from "../dates";
import { Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { useLoad } from "../use-load";

const DAY_MS = 86400000;

export function CustomerDetail({ customer }: { customer: Customer }) {
	const { t, i18n } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const load = useCallback(async () => {
		const now = Date.now();
		const range = (start: number, end: number) => ({ start: new Date(start).toISOString(), end: new Date(end).toISOString() });
		const api = client!.management.registrations;
		const ranges = [range(now - 180 * DAY_MS, now - 90 * DAY_MS), range(now - 90 * DAY_MS, now + 1)];
		const responses = await Promise.all(
			ranges.flatMap((range) => [api.listHistory({ customerId: customer.customerId, range }), api.listPending({ range }), api.listRegistered({ range })]),
		);
		return responses
			.flatMap((response) => response.registrations)
			.filter((row) => row.customerId === customer.customerId && row.class && Date.parse(row.class.startsAt) >= now)
			.toSorted((a, b) => a.class!.startsAt.localeCompare(b.class!.startsAt));
	}, [client, customer.customerId]);
	const { data, failure, retry } = useLoad(load);
	return (
		<>
			<h2 className="font-display text-2xl font-bold">{getCustomerName(customer)}</h2>
			<p>
				<bdi>{customer.phoneNumber}</bdi> <bdi>{customer.contactEmail}</bdi>
			</p>
			<p>{t("customers." + customer.identityStatus)}</p>
			{capabilities.permissions.includes("memberships.read") && <CustomerCard key={customer.customerId} customerId={customer.customerId} />}
			<h3 className="mt-6 font-display text-xl font-bold">{t("customers.upcoming")}</h3>
			{failure && <Failed message={t(failure)} onRetry={retry} />}
			{!failure && !data && <Loading />}
			{data && !data.length && <p className="text-muted-foreground">{t("customers.noUpcoming")}</p>}
			{data && !!data.length && (
				<Table
					rows={data}
					columns={[
						{
							key: "date",
							label: t("fields.date"),
							cell: (row) => {
								const when = toIsrael(row.class!.startsAt);
								return (
									<bdi>
										{dayMonth(when.date, i18n.resolvedLanguage!)} {when.time}
									</bdi>
								);
							},
						},
						{ key: "name", label: t("classes.one"), cell: (row) => row.class!.name },
						{ key: "state", label: t("state"), cell: (row) => t("customers." + row.registrationStatus) },
					]}
				/>
			)}
		</>
	);
}
