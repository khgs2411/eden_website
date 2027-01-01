import { getCustomerName } from "./customer-name";
import { useProductContext, type Customer } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../button";
import { control } from "../fields";
import { Empty, Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { Tag } from "../tag";
import { useLoad } from "../use-load";

export function CustomerList({ selected, onSelect, activeOnly = false, unlinkedOnly = false }: { selected?: string; onSelect: (customer: Customer) => void; activeOnly?: boolean; unlinkedOnly?: boolean }) {
	const { t } = useTranslation("manager");
	const { client } = useProductContext();
	const api = client!.management.customers;
	const [search, setSearch] = useState("");
	const [pages, setPages] = useState(1);
	const load = useCallback(async () => {
		const customers: Customer[] = [];
		let cursor: string | undefined;
		for (let page = 0; page < pages; page++) {
			const result = await api.list({ limit: 100, search: search.trim() || undefined, cursor, status: activeOnly ? "active" : undefined });
			customers.push(...result.customers);
			cursor = result.nextCursor ?? undefined;
			if (!cursor) break;
		}
		return { customers: customers.filter((customer) => !unlinkedOnly || customer.identityStatus === "unlinked").toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)), cursor };
	}, [api, search, pages, activeOnly, unlinkedOnly]);
	const { data, failure, retry } = useLoad(load);
	return (
		<>
			<input
				type="search"
				className={control + " mt-4"}
				aria-label={t("customers.search")}
				placeholder={t("customers.search")}
				value={search}
				onChange={(event) => {
					setSearch(event.target.value);
					setPages(1);
				}}
			/>
			{!data && !failure && <Loading />}
			{failure && <Failed message={t(failure)} onRetry={retry} />}
			{data && !data.customers.length && <Empty title={t("customers.empty")}>{null}</Empty>}
			{data && !!data.customers.length && (
				<Table
					rows={data.customers.map((customer) => ({ ...customer, id: customer.customerId }))}
					selected={selected}
					onSelect={onSelect}
					columns={[
						{ key: "name", label: t("fields.name"), cell: (customer) => getCustomerName(customer) },
						{ key: "phone", label: t("customers.phone"), cell: (customer) => <bdi>{customer.phoneNumber}</bdi> },
						{
							key: "status",
							label: t("state"),
							cell: (customer) => <Tag tone={customer.status === "active" ? "plain" : "dash"}>{t("customers." + customer.status)}</Tag>,
						},
					]}
				/>
			)}
			{data?.cursor && (
				<button type="button" className={buttonClass() + " mt-4"} onClick={() => setPages(pages + 1)}>
					{t("customers.more")}
				</button>
			)}
		</>
	);
}
