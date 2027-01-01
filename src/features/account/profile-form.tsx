import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Note } from "@/components/ui/note";
import type { ProfileValues } from "./use-profile";

type ProfileFormProps = {
	initial: ProfileValues;
	/** The personal area edits the birth date and shows the email; the first sign-in asks for neither. */
	email?: string;
	action: string;
	onSave: (values: ProfileValues) => Promise<boolean>;
};

type Outcome = "nameRequired" | "futureBirthDate" | "saveFailed" | "saved";

export function ProfileForm({ initial, email, action, onSave }: ProfileFormProps) {
	const { t } = useTranslation();
	const [values, setValues] = useState(initial);
	const [outcome, setOutcome] = useState<Outcome | null>(null);
	const [busy, setBusy] = useState(false);
	const personal = email !== undefined;
	const today = localDate(new Date());

	function change(field: keyof ProfileValues, value: string) {
		setValues((previous) => ({ ...previous, [field]: value }));
		setOutcome(null);
	}

	async function submit(event: FormEvent) {
		event.preventDefault();
		if (!values.name.trim()) return setOutcome("nameRequired");
		if (values.birthDate > today) return setOutcome("futureBirthDate");
		setBusy(true);
		setOutcome((await onSave(values)) ? "saved" : "saveFailed");
		setBusy(false);
	}

	return (
		<form className="grid gap-4" noValidate onSubmit={(event) => void submit(event)}>
			<Field label={t("profile.name")} name="name" autoComplete="name" required value={values.name} onChange={(event) => change("name", event.target.value)} />
			<Field label={t(personal ? "profile.phone" : "profile.phoneOptional")} type="tel" name="phone" autoComplete="tel" dir="ltr" value={values.phone} onChange={(event) => change("phone", event.target.value)} />
			{personal && (
				<>
					<Field label={t("profile.birthDate")} type="date" name="birthDate" autoComplete="bday" dir="ltr" max={today} value={values.birthDate} onChange={(event) => change("birthDate", event.target.value)} />
					<Field label={t("auth.email")} type="email" name="email" dir="ltr" readOnly value={email} />
				</>
			)}
			{outcome === "saved" && <Note>{t("profile.saved")}</Note>}
			{outcome && outcome !== "saved" && <Note error>{t(`profile.${outcome}`)}</Note>}
			<Button type="submit" className="h-11 w-full bg-foreground font-display font-bold uppercase tracking-[0.14em] text-background" disabled={busy}>
				{outcome === "saveFailed" ? t("account.retry") : action}
			</Button>
		</form>
	);
}

/** Today in the visitor's own time zone, as a date input writes it. */
function localDate(date: Date) {
	return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}
