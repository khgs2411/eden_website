import { useProductContext, type Customer } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { Problem } from "../failure";

export function CustomerForm({ customer, onSaved, onClose }: { customer?: Customer; onSaved: (customer: Customer) => void; onClose: () => void }) {
	const { t } = useTranslation("manager");
	const { client } = useProductContext();
	const api = client!.management.customers;
	return (
		<FormDialog
			title={t(customer ? "customers.edit" : "customers.new")}
			submit="save"
			onClose={onClose}
			onSubmit={async (data) => {
				const displayName = String(data.get("name")).trim();
				if (!displayName) throw new Problem("customers.nameRequired");
				const fields = { displayName, phoneNumber: String(data.get("phone")).trim() || null, contactEmail: String(data.get("email")).trim() || null };
				const result = customer ? await api.update({ customerId: customer.customerId, ...fields }) : await api.create(fields);
				onSaved(result.customer);
				return t("customers.saved");
			}}>
			<TextField label={t("fields.name")} name="name" defaultValue={customer?.displayName} required wide />
			<TextField label={t("customers.phone")} name="phone" type="tel" defaultValue={customer?.phoneNumber ?? ""} />
			<TextField label={t("customers.email")} name="email" type="email" defaultValue={customer?.contactEmail ?? ""} />
		</FormDialog>
	);
}
