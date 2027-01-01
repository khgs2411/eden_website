import type { ProductChangeRequest } from "@class-kit/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Attachments } from "@/features/feedback/attachments";
import { useUploads, type RequestsApi } from "@/features/feedback/use-uploads";
import { buttonClass } from "../button";
import { ConsoleDialog } from "../dialog";
import { failureKey } from "../failure";
import { useToast } from "../use-toast";
import { StatusTag } from "./status-tag";

export function RequestDetail({
	request,
	api,
	onEdit,
	onChanged,
	onDeleted,
}: {
	request: ProductChangeRequest;
	api: RequestsApi;
	onEdit: () => void;
	onChanged: () => void;
	onDeleted: () => void;
}) {
	const { t, i18n } = useTranslation("manager");
	const toast = useToast();
	const uploads = useUploads(api);
	const [adding, setAdding] = useState(false);
	const [confirming, setConfirming] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const [failure, setFailure] = useState<string | null>(null);
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);
	const busy = deleting || uploads.files.some((file) => file.status === "uploading");
	const label = typeof request.context.label === "string" ? request.context.label : t("changes.noSpot");
	// Revisions retain their own attachments, so show filenames across the thread.
	const attachments = Array.from(
		new Map(
			[request, ...request.revisions]
				.flatMap((revision) => revision.attachments)
				.filter((file) => file.status === "uploaded")
				.map((file) => [file.id, file]),
		).values(),
	);
	async function remove() {
		if (busy) return;
		setDeleting(true);
		setFailure(null);
		try {
			await api.delete(request.id);
			toast(t("changes.deleted"));
			onDeleted();
		} catch (error) {
			setFailure(failureKey(error, "errors.delete"));
			setDeleting(false);
		}
	}
	return (
		<div className="grid justify-items-start gap-4">
			<h2 ref={heading} tabIndex={-1} className="font-display text-[1.6rem] font-bold break-words">
				{request.title ?? request.description.split("\n")[0]}
			</h2>
			<p className="flex flex-wrap items-center gap-3 text-sm">
				<StatusTag status={request.status} />
				<span>{t(`changes.types.${request.type}`)}</span>
				<time dateTime={request.created_at}>{new Date(request.created_at).toLocaleDateString(i18n.resolvedLanguage)}</time>
				<span className="text-muted-foreground">{label}</span>
			</p>
			<p className="break-words whitespace-pre-wrap">{request.description}</p>
			{attachments.length > 0 && (
				<ul aria-label={t("changes.files")} className="list-inside list-disc text-sm">
					{attachments.map((file) => (
						<li className="break-all" key={file.id}>
							{file.file_name}
						</li>
					))}
				</ul>
			)}
			<div className="flex flex-wrap gap-2">
				<button type="button" className={buttonClass()} disabled={busy} onClick={onEdit}>
					{t("changes.edit")}
				</button>
				<button type="button" className={buttonClass()} disabled={busy} aria-expanded={adding} onClick={() => setAdding(!adding)}>
					{t("changes.addFiles")}
				</button>
				<button type="button" className={buttonClass("bad")} disabled={busy} onClick={() => setConfirming(true)}>
					{t("changes.delete")}
				</button>
			</div>
			{adding && <Attachments uploads={uploads} locked={deleting} requestId={request.id} onUploaded={onChanged} />}
			{confirming && (
				<ConsoleDialog
					title={t("changes.delete")}
					onClose={() => {
						if (deleting) return;
						setConfirming(false);
						setFailure(null);
					}}>
					<p>{t("changes.deleteConfirm")}</p>
					{failure && (
						<p role="alert" className="mt-3 text-red-500">
							{t(failure)}
						</p>
					)}
					<div className="mt-5 flex justify-end">
						<button type="button" className={buttonClass("bad")} disabled={busy} onClick={() => void remove()}>
							{t("changes.delete")}
						</button>
					</div>
				</ConsoleDialog>
			)}
		</div>
	);
}
