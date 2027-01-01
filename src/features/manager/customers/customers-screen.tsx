import { useProductContext, type Customer } from "@class-kit/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../button";
import { FormDialog } from "../form-dialog";
import { Panes } from "../panes";
import { MergeDialog } from "./merge-dialog";
import { CustomerList } from "./customer-list";
import { CustomerDetail } from "./customer-detail";
import { CustomerForm } from "./customer-form";

export function CustomersScreen() {
	const { t } = useTranslation("manager");
	const { client, productUser, capabilities } = useProductContext();
	const canWrite = productUser?.role === "manager";
	const [selected, setSelected] = useState<Customer>();
	const [dialog, setDialog] = useState<"create" | "edit" | "status" | "merge" | "delete" | null>(null);
	const [revision, setRevision] = useState(0);
	useEffect(() => {
		const customerId = new URLSearchParams(window.location.hash.split("?")[1]).get("customer");
		if (!customerId) return;
		let current = true;
		void client!.management.customers.get(customerId).then(({ customer }) => { if (current) setSelected(customer); }, () => { if (current) window.location.replace("#/manage/customers"); });
		return () => { current = false; };
	}, [client]);
	function saved(customer: Customer) {
		setSelected(customer);
		setRevision((value) => value + 1);
	}
	return (
		<>
			<Panes
				onBack={() => setSelected(undefined)}
				list={
					<>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("customers.title")}</h1>
							{canWrite && (
								<button type="button" className={buttonClass("go")} onClick={() => setDialog("create")}>
									{t("customers.new")}
								</button>
							)}
						</div>
						<CustomerList key={revision} selected={selected?.customerId} onSelect={setSelected} />
					</>
				}
				detail={
					selected && (
						<>
							{canWrite && (
								<div className="mb-4 flex flex-wrap gap-2">
									<button type="button" className={buttonClass()} onClick={() => setDialog("edit")}>
										{t("edit")}
									</button>
									<button type="button" className={buttonClass()} onClick={() => setDialog("status")}>
										{t(selected.status === "active" ? "customers.deactivate" : "customers.reactivate")}
									</button>
								</div>
							)}
							<div className="mb-4 flex flex-wrap gap-2">
								{canWrite && selected.identityStatus === "linked" && <button className={buttonClass()} onClick={() => setDialog("merge")}>{t("customerMerge.title")}</button>}
								{capabilities.permissions.includes("customers.delete") && <button className={buttonClass("bad")} onClick={() => setDialog("delete")}>{t("deleteForever")}</button>}
							</div>
							<CustomerDetail key={revision} customer={selected} />
						</>
					)
				}
			/>
			{selected && dialog === "merge" && <MergeDialog survivor={selected} onSaved={saved} onClose={() => setDialog(null)} />}
			{selected && dialog === "delete" && <FormDialog title={t("deleteForever")} text={t("customerMerge.deleteText")} submit="deleteForever" tone="bad" onClose={() => setDialog(null)} onSubmit={async () => {
				await client!.management.customers.delete(selected.customerId);
				setSelected(undefined);
				setRevision((value) => value + 1);
				return t("customers.saved");
			}} />}
			{(dialog === "create" || dialog === "edit") && (
				<CustomerForm customer={dialog === "edit" ? selected : undefined} onSaved={saved} onClose={() => setDialog(null)} />
			)}
			{dialog === "status" && selected && (
				<FormDialog
					title={t(selected.status === "active" ? "customers.deactivate" : "customers.reactivate")}
					text={selected.status === "active" ? t("customers.deactivateText") : undefined}
					submit={selected.status === "active" ? "customers.deactivate" : "customers.reactivate"}
					onClose={() => setDialog(null)}
					onSubmit={async () => {
						const api = client!.management.customers;
						const result = await (selected.status === "active" ? api.deactivate(selected.customerId) : api.reactivate(selected.customerId));
						saved(result.customer);
						return t("customers.saved");
					}}
				/>
			)}
		</>
	);
}
