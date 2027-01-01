import { useProductContext } from "@class-kit/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Consent } from "@/components/ui/consent";
import { Note } from "@/components/ui/note";
import { pageHref } from "@/lib/page";
import type { DocumentType } from "./document-types";
import { useDocument } from "./use-document";

const pages = { terms: "terms", health_declaration: "health" } as const;

type AcceptDocumentProps = {
	type: DocumentType;
	context: "details" | "profile";
	action: string;
	onAccepted: () => void;
};

/** Read-and-tick acceptance of the document published in the page's language. */
export function AcceptDocument({ type, context, action, onAccepted }: AcceptDocumentProps) {
	const { t } = useTranslation();
	const { client } = useProductContext();
	const { state, locale, reload } = useDocument(type);
	const [checked, setChecked] = useState(false);
	const [problem, setProblem] = useState<"changed" | "failed" | null>(null);
	const [busy, setBusy] = useState(false);

	if (state.kind === "loading") return <p className="text-sm text-muted-foreground">{t("account.loading")}</p>;
	if (state.kind === "unpublished") return <Note>{t(`documents.unpublished.${type}`)}</Note>;
	if (state.kind === "failed") {
		return (
			<Note error>
				{t("documents.failed")}
				<Button type="button" variant="outline" onClick={reload}>
					{t("account.retry")}
				</Button>
			</Note>
		);
	}
	const { version } = state.document;

	async function accept() {
		setBusy(true);
		setProblem(null);
		try {
			const response = await client!.productDocuments.accept(type, { locale, fallbackLocale: locale, version, context });
			if (!response.error) return onAccepted();
			if (response.error.code !== "document_changed") return setProblem("failed");
			setProblem("changed");
			setChecked(false);
			reload();
		} catch {
			setProblem("failed");
		} finally {
			setBusy(false);
		}
	}

	return (
		<div className="grid gap-4">
			<Consent checked={checked} onChange={setChecked} before={t("documents.consent")} linkHref={pageHref(pages[type])} linkText={t(`documents.title.${type}`)} />
			{problem && <Note error>{t(`documents.${problem}`)}</Note>}
			<Button type="button" variant="outline" className="h-11 w-full" disabled={!checked || busy} onClick={() => void accept()}>
				{action}
			</Button>
		</div>
	);
}
