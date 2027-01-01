// The new and edit template dialog.
import { useProductContext, type ClassTemplate, type RegistrationPolicy } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { Check, control, Labelled, TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { PolicyField } from "../policy-field";
import { CLASS_NOTE, EDanceStyle, TICKET_LINK, styleOf, ticketLinkOf } from "@/features/booking/class-fields";
import { Problem } from "../failure";
import { DEFAULT_LENGTH, lengthOf, withTemplateFields } from "./template-model";

// What the approved mockup offers for a new template.
const NEW_PLACES = 14;

type Props = {
	/** The template being edited; a new one without it. */
	template?: ClassTemplate;
	onSaved: (templateId: string) => Promise<unknown>;
	onClose: () => void;
};

export function TemplateForm({ template, onSaved, onClose }: Props) {
	const { t } = useTranslation("manager");
	const api = useProductContext().client!.management.templates;

	async function save(data: FormData) {
		const text = (name: string) => String(data.get(name)).trim();
		const link = text("ticketLink");
		if (link && !ticketLinkOf(link)) throw new Problem("booking.invalidLink");
		const fields = {
			category: styleOf(text("style")),
			name: text("name"),
			description: text("description") || null,
			defaultLocation: text("place"),
			defaultCapacity: Number(text("places")),
			defaultRegistrationPolicy: text("policy") as RegistrationPolicy,
			...withTemplateFields(Number(text("minutes")), link, text("note"), template),
		};
		const saved = template
			? await api.update({ templateId: template.id, ...fields, applyToUpcomingLessons: data.has("apply") })
			: await api.create({ ...fields, defaultVisibility: "public", defaultMembershipRequirement: "none" });
		await onSaved(saved.template.id);
		return t(template ? "templates.saved" : "templates.created");
	}

	return (
		<FormDialog
			title={t(template ? "templates.editTitle" : "templates.new")}
			submit={template ? "save" : "templates.create"}
			onSubmit={save}
			onClose={onClose}>
			<TextField label={t("fields.name")} name="name" wide required defaultValue={template?.name} />
			<Labelled label={t("booking.style")} wide>
				<select className={control} name="style" defaultValue={styleOf(template?.category)}>
					{Object.values(EDanceStyle).map((style) => <option key={style} value={style}>{t(`booking.${style}`)}</option>)}
				</select>
			</Labelled>
			<TextField label={t("booking.ticketLink")} name="ticketLink" wide type="url" defaultValue={String(template?.custom_defaults?.[TICKET_LINK] ?? "")} />
			<TextField label={t("booking.note")} name="note" wide defaultValue={String(template?.custom_defaults?.[CLASS_NOTE] ?? "")} />
			<Labelled label={t("fields.description")} wide>
				<textarea className={control} name="description" rows={2} defaultValue={template?.description ?? ""} />
			</Labelled>
			<TextField label={t("fields.place")} name="place" wide required defaultValue={template?.default_location ?? ""} />
			<TextField
				label={t("fields.length")}
				name="minutes"
				type="number"
				min={1}
				max={1440}
				required
				defaultValue={template ? lengthOf(template) : DEFAULT_LENGTH}
			/>
			<TextField label={t("fields.places")} name="places" type="number" min={1} required defaultValue={template?.default_capacity ?? NEW_PLACES} />
			<PolicyField name="policy" current={template?.default_registration_policy} defaultValue={template?.default_registration_policy} />
			{template && <Check label={t("templates.apply")} name="apply" defaultChecked />}
		</FormDialog>
	);
}
