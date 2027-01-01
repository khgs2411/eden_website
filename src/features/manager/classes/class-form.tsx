// The new and edit class dialog.
import { useProductContext, type ClassTemplate, type RegistrationPolicy } from "@class-kit/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { addMinutes, fromIsrael, israelToday, minutesBetween, toIsrael } from "@/lib/israel-time";
import { EDanceStyle, styleOf } from "@/features/booking/class-fields";
import { Problem } from "../failure";
import { control, Labelled, TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { PolicyField } from "../policy-field";
import { lengthOf } from "../templates/template-model";
import type { Lesson } from "./class-model";

// What the approved mockup offers before a template says otherwise.
const DEFAULT_START = "18:30";
const DEFAULT_PLACES = 14;

type Values = { style: EDanceStyle; name: string; date: string; start: string; end: string; places: string; place: string; policy: RegistrationPolicy };

function fromTemplate(values: Values, template: ClassTemplate | undefined): Values {
	if (!template) return values;
	return {
		...values,
		name: template.name,
		style: styleOf(template.category),
		end: addMinutes(values.start, lengthOf(template)),
		places: String(template.default_capacity),
		place: template.default_location ?? "",
		policy: template.default_registration_policy,
	};
}

function initial(lesson: Lesson | undefined): Values {
	if (!lesson) {
		return {
			name: "",
			style: EDanceStyle.Other,
			date: "",
			start: DEFAULT_START,
			end: addMinutes(DEFAULT_START, 60),
			places: String(DEFAULT_PLACES),
			place: "",
			policy: "approval_required",
		};
	}
	const starts = toIsrael(lesson.starts_at);
	return {
		name: lesson.name,
		style: styleOf(lesson.category),
		date: starts.date,
		start: starts.time,
		end: toIsrael(lesson.ends_at).time,
		places: String(lesson.capacity),
		place: lesson.location ?? "",
		policy: lesson.registration_policy,
	};
}

type Props = {
	/** The class being edited; a new one without it. */
	lesson?: Lesson;
	/** The templates a new class can start from, and the one already chosen. */
	templates?: ClassTemplate[];
	templateId?: string;
	onSaved: (classId: string) => Promise<unknown> | void;
	onClose: () => void;
};

export function ClassForm({ lesson, templates = [], templateId: chosen = "", onSaved, onClose }: Props) {
	const { t } = useTranslation("manager");
	const api = useProductContext().client!.management.classes;
	const offered = templates.filter((template) => template.status === "active");
	const [templateId, setTemplateId] = useState(chosen);
	const [values, setValues] = useState(() =>
		fromTemplate(
			initial(lesson),
			offered.find((template) => template.id === chosen),
		),
	);
	const set = (change: Partial<Values>) => setValues((before) => ({ ...before, ...change }));

	async function save() {
		if (values.end <= values.start) throw new Problem("errors.endBeforeStart");
		const fields = {
			name: values.name.trim(),
			category: values.style,
			startsAt: fromIsrael(values.date, values.start),
			endsAt: fromIsrael(values.date, values.end),
			capacity: Number(values.places),
			location: values.place.trim(),
			registrationPolicy: values.policy,
		};
		const saved = lesson
			? await api.update({ classId: lesson.id, ...fields })
			: await api.create({ ...fields, templateId: templateId || null, status: "draft", visibility: "public", membershipRequirement: "none" });
		await onSaved(saved.class.id);
		return t(lesson ? "classes.updated" : "classes.saved");
	}

	return (
		<FormDialog
			title={t(lesson ? "classes.editTitle" : "classes.newTitle")}
			text={lesson ? undefined : t("classes.newText")}
			submit={lesson ? "save" : "classes.saveDraft"}
			onSubmit={save}
			onClose={onClose}>
			{!lesson && (
				<Labelled label={t("fields.template")} wide>
					<select
						className={control}
						name="template"
						value={templateId}
						onChange={(event) => {
							setTemplateId(event.target.value);
							setValues((before) =>
								fromTemplate(
									before,
									offered.find((template) => template.id === event.target.value),
								),
							);
						}}>
						<option value="">{t("classes.noTemplate")}</option>
						{offered.map((template) => (
							<option key={template.id} value={template.id}>
								{template.name}
							</option>
						))}
					</select>
				</Labelled>
			)}
			<Labelled label={t("booking.style")} wide>
				<select className={control} name="style" value={values.style} onChange={(event) => set({ style: styleOf(event.target.value) })}>
					{Object.values(EDanceStyle).map((style) => <option key={style} value={style}>{t(`booking.${style}`)}</option>)}
				</select>
			</Labelled>
			<TextField label={t("fields.name")} name="name" wide required value={values.name} onChange={(event) => set({ name: event.target.value })} />
			<TextField
				label={t("fields.date")}
				name="date"
				type="date"
				required
				min={lesson ? undefined : israelToday()}
				value={values.date}
				onChange={(event) => set({ date: event.target.value })}
			/>
			<TextField
				label={t("fields.places")}
				name="places"
				type="number"
				min={1}
				required
				value={values.places}
				onChange={(event) => set({ places: event.target.value })}
			/>
			<TextField
				label={t("fields.start")}
				name="start"
				type="time"
				required
				value={values.start}
				onChange={(event) => {
					const start = event.target.value;
					// The class keeps its length when it moves.
					set(start && values.start && values.end ? { start, end: addMinutes(start, minutesBetween(values.start, values.end)) } : { start });
				}}
			/>
			<TextField label={t("fields.end")} name="end" type="time" required value={values.end} onChange={(event) => set({ end: event.target.value })} />
			<TextField label={t("fields.place")} name="place" wide required value={values.place} onChange={(event) => set({ place: event.target.value })} />
			<PolicyField
				name="policy"
				current={lesson?.registration_policy}
				value={values.policy}
				onChange={(event) => set({ policy: event.target.value as RegistrationPolicy })}
			/>
		</FormDialog>
	);
}
