import { useProductContext, type ProductChangeRequest } from "@class-kit/react";
import { useEffect, useReducer, useState } from "react";
import { useTranslation } from "react-i18next";
import { spotContext } from "@/features/feedback/request-model";
import { RequestSheet } from "@/features/feedback/request-sheet";
import { buttonClass } from "../button";
import { ConsoleDialog } from "../dialog";
import { failureKey } from "../failure";
import { Panes } from "../panes";
import { Empty, Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { RequestDetail } from "./request-detail";
import { StatusTag } from "./status-tag";

type ListState = { phase: "loading" | "loaded" | "failed"; requests: ProductChangeRequest[]; failure: string };
type ListEvent = { type: "loading" } | { type: "loaded"; requests: ProductChangeRequest[] } | { type: "failed"; failure: string };

function transition(state: ListState, event: ListEvent): ListState {
	if (event.type === "loaded") return { ...state, phase: "loaded", requests: event.requests.toSorted((a, b) => b.created_at.localeCompare(a.created_at)) };
	if (event.type === "failed") return { ...state, phase: "failed", failure: event.failure };
	// A refresh of a loaded list keeps its rows and the open detail.
	return state.phase === "loaded" ? state : { ...state, phase: "loading" };
}

type Form = { context: Record<string, unknown>; request?: ProductChangeRequest; open: boolean };

export function ChangesScreen({ theme }: { theme: string }) {
	const { t, i18n } = useTranslation("manager");
	const { client, session } = useProductContext();
	const api = client!.management.changeRequests;
	const [state, dispatch] = useReducer(transition, { phase: "loading", requests: [], failure: "" });
	const [reload, setReload] = useState(0);
	// An edit saves a new revision, so the thread is what stays selected.
	const [threadId, setThreadId] = useState<string | null>(null);
	const [form, setForm] = useState<Form | null>(null);
	const refresh = () => setReload((value) => value + 1);
	useEffect(() => {
		let active = true;
		dispatch({ type: "loading" });
		api.list().then(
			({ requests }) => {
				if (active) dispatch({ type: "loaded", requests });
			},
			(error: unknown) => {
				if (active) dispatch({ type: "failed", failure: failureKey(error, "errors.load") });
			},
		);
		return () => {
			active = false;
		};
	}, [api, reload]);
	const selected = state.requests.find((request) => request.thread_id === threadId);

	function openForm(request?: ProductChangeRequest) {
		// A form closed while it was still sending comes back instead of a second one.
		if (form) return setForm({ ...form, open: true });
		setForm({ context: request?.context ?? spotContext(null, i18n.resolvedLanguage!, theme), request, open: true });
	}

	return (
		<>
			<Panes
				onBack={() => setThreadId(null)}
				list={
					<>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("changes.title")}</h1>
							<button type="button" className={buttonClass("go")} onClick={() => openForm()}>
								{t("changes.new")}
							</button>
						</div>
						{state.phase === "loading" && <Loading />}
						{state.phase === "failed" && <Failed message={t(state.failure)} onRetry={refresh} />}
						{state.phase === "loaded" && !state.requests.length && <Empty title={t("changes.emptyTitle")}>{t("changes.emptyText")}</Empty>}
						{state.phase === "loaded" && !!state.requests.length && (
							<Table
								rows={state.requests}
								selected={selected?.id}
								onSelect={(request) => setThreadId(request.thread_id)}
								columns={[
									{ key: "request", label: t("changes.request"), cell: (request) => request.title ?? request.description.split("\n")[0] },
									{ key: "type", label: t("changes.type"), wideOnly: true, cell: (request) => t(`changes.types.${request.type}`) },
									{
										key: "sent",
										label: t("changes.sent"),
										cell: (request) => new Date(request.created_at).toLocaleDateString(i18n.resolvedLanguage),
									},
									{ key: "status", label: t("changes.state"), cell: (request) => <StatusTag status={request.status} /> },
								]}
							/>
						)}
					</>
				}
				detail={
					selected && (
						<RequestDetail
							key={selected.id}
							request={selected}
							api={api}
							onEdit={() => openForm(selected)}
							onChanged={refresh}
							onDeleted={() => {
								setThreadId(null);
								refresh();
							}}
						/>
					)
				}
			/>
			{form && (
				<RequestSheet
					Surface={ConsoleDialog}
					open={form.open}
					api={api}
					draftKey={`eden-feedback:${session!.user.id}:${form.request?.id ?? "console"}`}
					request={form.request}
					context={form.context}
					onClose={(keepPending) => setForm(keepPending ? { ...form, open: false } : null)}
					onSaved={refresh}
				/>
			)}
		</>
	);
}
