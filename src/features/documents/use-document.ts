import { useProductContext, type ProductDocument } from "@class-kit/react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { DocumentType } from "./document-types";

export type DocumentState = { kind: "loading" } | { kind: "unpublished" } | { kind: "failed" } | { kind: "published"; document: ProductDocument };

/** The published document in one language, the page's by default. No other language stands in for a missing one. */
export function useDocument(type: DocumentType, documentLocale?: string) {
	const { client } = useProductContext();
	const { i18n } = useTranslation();
	const locale = documentLocale ?? i18n.resolvedLanguage ?? "he";
	const [attempt, setAttempt] = useState(0);
	const [loaded, setLoaded] = useState<{ key: string; state: DocumentState } | null>(null);
	const key = `${type}:${locale}:${attempt}`;

	useEffect(() => {
		let current = true;
		async function load(): Promise<DocumentState> {
			const response = await client!.productDocuments.get(type, { locale, fallbackLocale: locale });
			if (!response.error) return { kind: "published", document: response.data.document };
			return { kind: response.error.code === "not_found" ? "unpublished" : "failed" };
		}
		load()
			.catch((): DocumentState => ({ kind: "failed" }))
			.then((state) => current && setLoaded({ key, state }));
		return () => {
			current = false;
		};
	}, [client, type, locale, key]);

	const reload = useCallback(() => setAttempt((count) => count + 1), []);

	return { state: loaded?.key === key ? loaded.state : ({ kind: "loading" } as const), locale, reload };
}
