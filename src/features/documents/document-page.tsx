import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/note";
import { PageHead } from "@/components/ui/page-head";
import type { DocumentType } from "./document-types";
import { MarkdownContent } from "./markdown-content";
import { useDocument } from "./use-document";

export function DocumentPage({ type }: { type: DocumentType }) {
	const { t } = useTranslation();
	const { state, reload } = useDocument(type);
	const published = state.kind === "published" ? state.document : null;

	return (
		<>
			<PageHead kicker={published ? t("documents.version", { version: published.version }) : t("documents.kicker")} title={published?.title ?? t(`documents.title.${type}`)} />
			{state.kind === "loading" && <p className="text-sm text-muted-foreground">{t("account.loading")}</p>}
			{state.kind === "unpublished" && <Note>{t(`documents.unpublished.${type}`)}</Note>}
			{state.kind === "failed" && (
				<Note error>
					{t("documents.failed")}
					<Button type="button" variant="outline" onClick={reload}>
						{t("account.retry")}
					</Button>
				</Note>
			)}
			{published && <MarkdownContent markdown={published.content_markdown} />}
		</>
	);
}
