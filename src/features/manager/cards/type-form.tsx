import { useProductContext, type ClassTemplate, type MembershipType } from "@class-kit/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, control, Labelled, TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { Problem } from "../failure";

export function TypeForm({ cardType, templates, onSaved, onClose }: {
	cardType?: MembershipType;
	templates: ClassTemplate[];
	onSaved: (id: string) => Promise<unknown>;
	onClose: () => void;
}) {
	const { t } = useTranslation("manager");
	const api = useProductContext().client!.management.memberships;
	const [stock, setStock] = useState(String(cardType?.default_stock ?? ""));
	const hasStock = !cardType || ["stock", "limited_stock"].includes(cardType.mode);
	const hasDays = !cardType || ["limited", "limited_stock"].includes(cardType.mode);
	return (
		<FormDialog title={t(cardType ? "cards.edit" : "cards.new")} submit={cardType ? "save" : "cards.create"} onClose={onClose}
			onSubmit={async (data) => {
				const name = String(data.get("name")).trim();
				if (!name) throw new Problem("customers.nameRequired");
				const defaultStock = stock ? Number(stock) : null;
				const days = data.get("days");
				const defaultDurationDays = days ? Number(days) : null;
				const fields = { name, defaultStock, defaultDurationDays, templateId: String(data.get("template")) || null,
					renewal: defaultStock && data.has("renew") ? "monthly" as const : "none" as const };
				const saved = cardType ? await api.updateType({ membershipTypeId: cardType.id, ...fields }) :
					await api.createType({ ...fields, mode: defaultStock ? (defaultDurationDays ? "limited_stock" : "stock") : (defaultDurationDays ? "limited" : "infinite") });
				await onSaved(saved.membership_type.id);
				return t("cards.saved");
			}}>
			<TextField name="name" label={t("fields.name")} wide required defaultValue={cardType?.name} />
			{hasStock && <TextField name="stock" label={t("cards.entries")} type="number" min={1} required={!!cardType} value={stock} onChange={(event) => setStock(event.target.value)} placeholder={t("cards.unlimited")} />}
			{hasDays && <TextField name="days" label={t("cards.days")} type="number" min={1} required={!!cardType} defaultValue={cardType?.default_duration_days ?? ""} placeholder={t("cards.unlimited")} />}
			<Labelled label={t("cards.classes")} wide>
				<select name="template" className={control} defaultValue={cardType?.template_id ?? ""}>
					<option value="">{t("cards.all")}</option>
					{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
				</select>
			</Labelled>
			{hasStock && !!stock && <Check name="renew" label={t("cards.renew")} defaultChecked={cardType?.renewal === "monthly"} />}
			{cardType && <p className="text-muted-foreground sm:col-span-2">{t("cards.editNote")}</p>}
		</FormDialog>
	);
}
