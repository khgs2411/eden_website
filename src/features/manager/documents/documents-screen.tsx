import { useProductContext } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import type { DocumentType } from "@/features/documents/document-types";
import { languages, type LanguageCode } from "@/i18n";
import { mayLeave } from "@/lib/page";
import { cn } from "@/lib/utils";
import { buttonClass } from "../button";
import { Panes } from "../panes";
import { Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { Tag } from "../tag";
import { useLoad } from "../use-load";
import { DocumentEditor } from "./document-editor";

const TYPES: DocumentType[] = ["terms", "health_declaration"];
/** The site's own language, whose published version the list names. */
const SITE_LANGUAGE: LanguageCode = "he";

export function DocumentsScreen() {
	const { t, i18n } = useTranslation("manager");
	const api = useProductContext().client!.management.productDocuments;
	const [selected, setSelected] = useState<DocumentType | null>(null);
	const [locale, setLocale] = useState<LanguageCode>(SITE_LANGUAGE);

	const load = useCallback(
		() =>
			Promise.all(
				TYPES.map(async (type) => {
					const [{ versions }, ...drafts] = await Promise.all([
						api.listVersions(type, { locale: SITE_LANGUAGE }),
						...languages.map(({ code }) => api.getDraft(type, { locale: code })),
					]);
					return { id: type, version: versions.find((version) => version.is_active)?.version, changed: drafts.some(({ draft }) => draft) };
				}),
			),
		[api],
	);
	const { data, failure, refresh, retry } = useLoad(load);

	const name = (type: DocumentType) => i18n.t(`documents.title.${type}`, { ns: "translation" });
	const leave = (to: () => void) => {
		if (mayLeave()) to();
	};

	return (
		<Panes
			onBack={() => leave(() => setSelected(null))}
			detail={
				selected && (
					<div className="grid gap-4">
						<h2 className="font-display text-[1.8rem] leading-tight font-bold">{name(selected)}</h2>
						<div className="flex flex-wrap gap-1.5" role="group" aria-label={t("documents.language")}>
							{languages.map(({ code, label }) => (
								<button
									key={code}
									type="button"
									lang={code}
									aria-pressed={locale === code}
									className={cn(buttonClass(), locale === code && "border-foreground bg-foreground text-background hover:bg-foreground")}
									onClick={() => locale !== code && leave(() => setLocale(code))}>
									{label}
								</button>
							))}
						</div>
						<DocumentEditor key={`${selected}:${locale}`} type={selected} locale={locale} onChanged={refresh} />
					</div>
				)
			}
			list={
				<>
					<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("documents.title")}</h1>
					{!data && !failure && <Loading />}
					{failure && <Failed message={t(failure)} onRetry={retry} />}
					{data && (
						<Table
							rows={data}
							selected={selected ?? undefined}
							onSelect={(row) => row.id !== selected && leave(() => setSelected(row.id))}
							columns={[
								{ key: "document", label: t("documents.one"), cell: (row) => name(row.id) },
								{
									key: "live",
									label: t("documents.onSite"),
									cell: (row) =>
										row.version ? t("documents.version", { n: row.version }) : <Tag tone="bad">{t("documents.unpublished")}</Tag>,
								},
								{
									key: "draft",
									label: t("documents.draft"),
									cell: (row) =>
										row.changed ? (
											<Tag tone="hot">{t("documents.changes")}</Tag>
										) : (
											<span className="text-muted-foreground">{t("documents.none")}</span>
										),
								},
							]}
						/>
					)}
				</>
			}
		/>
	);
}
