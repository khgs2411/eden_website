// One document in one language: its draft, publishing it, and the published versions.
import { useProductContext } from "@class-kit/react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import type { DocumentType } from "@/features/documents/document-types";
import { languages, type LanguageCode } from "@/i18n";
import { toIsrael } from "@/lib/israel-time";
import { guardLeaving } from "@/lib/page";
import { buttonClass } from "../button";
import { fullDate } from "../dates";
import { Problem } from "../failure";
import { FailureLine } from "../failure-line";
import { control, Labelled, TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { Failed, Loading } from "../screen-state";
import { Tag } from "../tag";
import { useAction } from "../use-action";
import { useLoad } from "../use-load";
import { useToast } from "../use-toast";

type Props = { type: DocumentType; locale: LanguageCode; onChanged: () => Promise<unknown> };

export function DocumentEditor({ type, locale, onChanged }: Props) {
	const { t } = useTranslation("manager");
	const api = useProductContext().client!.management.productDocuments;
	// A new number reads the document again and starts the form over.
	const [reading, setReading] = useState(0);

	const load = useCallback(async () => {
		const [{ draft, active_version_id: activeId }, { versions }] = await Promise.all([api.getDraft(type, { locale }), api.listVersions(type, { locale })]);
		// Publishing removes the draft, so without one the form starts from what is on the site.
		const source = draft ?? (activeId ? (await api.getVersion(activeId)).version : null);
		return { reading, draft, activeId, versions, title: source?.title ?? "", body: source?.content_markdown ?? "" };
	}, [api, type, locale, reading]);
	const { data, failure, retry } = useLoad(load);

	if (failure) return <Failed message={t(failure)} onRetry={retry} />;
	if (!data) return <Loading />;
	const readAgain = async () => {
		setReading((number) => number + 1);
		await onChanged();
	};
	return <DocumentForm key={data.reading} type={type} locale={locale} loaded={data} onSaved={onChanged} onReadAgain={readAgain} />;
}

type Loaded = {
	draft: { revision: number; effective_at: string | null } | null;
	activeId: string | null;
	versions: { id: string; version: number; published_at: string; is_active: boolean }[];
	title: string;
	body: string;
};

type FormProps = {
	type: DocumentType;
	locale: LanguageCode;
	loaded: Loaded;
	onSaved: () => Promise<unknown>;
	onReadAgain: () => Promise<unknown>;
};

function DocumentForm({ type, locale, loaded, onSaved, onReadAgain }: FormProps) {
	const { t, i18n } = useTranslation("manager");
	const api = useProductContext().client!.management.productDocuments;
	const toast = useToast();
	const { busy, failure, run } = useAction();
	const [title, setTitle] = useState(loaded.title);
	const [body, setBody] = useState(loaded.body);
	// What ClassKit holds, as far as this form knows.
	const [held, setHeld] = useState({ revision: loaded.draft?.revision ?? null, title: loaded.title, body: loaded.body });
	const [conflicted, setConflicted] = useState(false);
	const [publishing, setPublishing] = useState<number | null>(null);
	const publish = useRef(false);

	const unsaved = title !== held.title || body !== held.body;
	const question = t("documents.leave");
	useEffect(() => (unsaved ? guardLeaving(() => window.confirm(question)) : undefined), [unsaved, question]);

	const dir = languages.find((language) => language.code === locale)!.dir;

	/** The saved draft's revision, or `null` when the document changed elsewhere and nothing was written. */
	async function save() {
		if (!title.trim() || !body.trim()) throw new Problem("errors.documentEmpty");
		try {
			const { draft } = await api.saveDraft({
				documentType: type,
				locale,
				title,
				contentMarkdown: body,
				effectiveAt: loaded.draft?.effective_at ?? null,
				expectedRevision: held.revision,
			});
			setHeld({ revision: draft.revision, title, body });
			setConflicted(false);
			return draft.revision;
		} catch (error) {
			if ((error as { code?: string }).code !== "conflict") throw error;
			setConflicted(true);
			return null;
		}
	}

	function submit(event: FormEvent) {
		event.preventDefault();
		const thenPublish = publish.current;
		publish.current = false;
		void run(async () => {
			const revision = await save();
			if (revision === null) return;
			await onSaved();
			if (thenPublish) setPublishing(revision);
			else toast(t("documents.saved"));
		});
	}

	return (
		<>
			<form className="grid gap-3" onSubmit={submit}>
				<TextField
					label={t("documents.fieldTitle")}
					name="title"
					dir={dir}
					lang={locale}
					value={title}
					onChange={(event) => setTitle(event.target.value)}
				/>
				<Labelled label={t("documents.content")}>
					<textarea
						className={control}
						name="content"
						rows={14}
						dir={dir}
						lang={locale}
						value={body}
						onChange={(event) => setBody(event.target.value)}
					/>
				</Labelled>
				{conflicted && (
					<div role="alert" className="grid justify-items-start gap-2 rounded border border-red-500 p-3">
						<p>{t("documents.conflict")}</p>
						<button type="button" className={buttonClass()} onClick={() => (!unsaved || window.confirm(question)) && void onReadAgain()}>
							{t("documents.loadNewer")}
						</button>
					</div>
				)}
				<FailureLine failure={failure} />
				<div className="flex flex-wrap gap-2.5">
					<button type="submit" className={buttonClass()} disabled={busy} onClick={() => (publish.current = false)}>
						{t("documents.saveDraft")}
					</button>
					<button type="submit" className={buttonClass("go")} disabled={busy} onClick={() => (publish.current = true)}>
						{t("documents.publish")}
					</button>
				</div>
			</form>
			<section>
				<h3 className="font-display text-xl font-bold">{t("documents.versions")}</h3>
				{loaded.versions.length ? (
					<ul className="mt-2">
						{loaded.versions.map((version) => (
							<li key={version.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-border py-2">
								<span className="font-semibold">{t("documents.version", { n: version.version })}</span>
								<span>{fullDate(toIsrael(version.published_at).date, i18n.resolvedLanguage!)}</span>
								{version.is_active && <Tag>{t("documents.live")}</Tag>}
							</li>
						))}
					</ul>
				) : (
					<p className="mt-2 text-muted-foreground">{t("documents.noVersions")}</p>
				)}
			</section>
			{publishing !== null && (
				<FormDialog
					title={t("documents.publish")}
					text={t("documents.publishText")}
					submit="documents.publishNow"
					onClose={() => setPublishing(null)}
					onSubmit={async () => {
						try {
							await api.publishDraft({ documentType: type, locale, expectedDraftRevision: publishing, expectedActiveVersionId: loaded.activeId });
						} catch (error) {
							if ((error as { code?: string }).code !== "conflict") throw error;
							setConflicted(true);
							throw new Problem("documents.conflict");
						}
						await onReadAgain();
						return t("documents.published");
					}}
				/>
			)}
		</>
	);
}
