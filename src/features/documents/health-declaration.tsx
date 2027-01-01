import { useTranslation } from "react-i18next";
import { Note } from "@/components/ui/note";
import { AcceptDocument } from "./accept-document";
import type { Acceptance } from "./use-acceptances";
import { useDocument } from "./use-document";

/** The optional signature in the personal area. */
export function HealthDeclaration({ acceptances, onSigned }: { acceptances: Acceptance[]; onSigned: () => void }) {
	const { t } = useTranslation();
	const signed = acceptances.find((acceptance) => acceptance.documentType === "health_declaration");

	return (
		<section className="grid gap-4">
			<h2 className="font-display text-2xl font-bold uppercase">{t("documents.title.health_declaration")}</h2>
			{signed ? (
				<Signed signed={signed} onSigned={onSigned} />
			) : (
				<>
					<Note>{t("health.optional")}</Note>
					<AcceptDocument type="health_declaration" context="profile" action={t("health.sign")} onAccepted={onSigned} />
				</>
			)}
		</section>
	);
}

function Signed({ signed, onSigned }: { signed: Acceptance; onSigned: () => void }) {
	const { t } = useTranslation();
	// Each language numbers its own versions, so "newer" is judged in the language that was signed.
	const { state } = useDocument("health_declaration", signed.documentLocale);
	const outdated = state.kind === "published" && state.document.version > signed.documentVersion;

	return (
		<>
			<span className="justify-self-start -rotate-3 rounded border-2 border-emerald-500! px-3 py-1 font-display text-sm font-bold uppercase tracking-[0.2em] text-emerald-500">{t("health.stamp")}</span>
			<p className="text-sm leading-6 text-muted-foreground">{t(outdated ? "health.outdated" : "health.current", { version: signed.documentVersion })}</p>
			{outdated && <AcceptDocument type="health_declaration" context="profile" action={t("health.sign")} onAccepted={onSigned} />}
		</>
	);
}
