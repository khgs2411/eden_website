import { useProductContext } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../button";
import { FormDialog } from "../form-dialog";
import { Panes } from "../panes";
import { Empty, Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { Tag } from "../tag";
import { useLoad } from "../use-load";
import { TypeForm } from "./type-form";
import { Holders } from "./holders";
import { useHolders } from "./use-holders";

export function CardsScreen() {
	const { t } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management;
	const holders = useHolders();
	const canWrite = capabilities.permissions.includes("memberships.manage");
	const [selectedId, setSelectedId] = useState<string>();
	const [dialog, setDialog] = useState<"new" | "edit" | "disable">();
	const load = useCallback(async () => {
		const [types, templates] = await Promise.all([api.memberships.listTypes(), api.templates.list()]);
		return { types: types.membership_types, templates: templates.templates };
	}, [api]);
	const { data, failure, refresh, retry } = useLoad(load);
	const selected = data?.types.find((type) => type.id === selectedId);
	const rows = data?.types.toSorted((a, b) => Number(b.status === "active") - Number(a.status === "active")) ?? [];
	return (
		<>
			<Panes onBack={() => setSelectedId(undefined)} detail={selected && <>
				<h2 className="font-display text-2xl font-bold">{selected.name}</h2>
				{canWrite && selected.status === "active" && <div className="mt-4 flex gap-2">
					<button className={buttonClass()} onClick={() => setDialog("edit")}>{t("cards.edit")}</button>
					<button className={buttonClass("bad")} onClick={() => setDialog("disable")}>{t("cards.disable")}</button>
				</div>}
				<Holders typeId={selected.id} holders={holders} />
			</>} list={<>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h1 className="font-display text-[2.1rem] font-bold">{t("cards.title")}</h1>
					{canWrite && <button className={buttonClass("go")} disabled={!data} onClick={() => setDialog("new")}>{t("cards.new")}</button>}
				</div>
				{failure && <Failed message={t(failure)} onRetry={retry} />}
				{!data && !failure && <Loading />}
				{data && !rows.length && <Empty title={t("cards.emptyTitle")}>{t("cards.emptyText")}
					{canWrite && <button className={`${buttonClass("go")} mx-auto mt-4 block`} onClick={() => setDialog("new")}>{t("cards.first")}</button>}
				</Empty>}
				{!!rows.length && <Table rows={rows} selected={selectedId} onSelect={(row) => setSelectedId(row.id)} columns={[
					{ key: "name", label: t("cards.type"), cell: (row) => <>{row.name} {row.status !== "active" && <Tag tone="dash">{t("templates.inactive")}</Tag>}</> },
					{ key: "stock", label: t("cards.entries"), cell: (row) => row.default_stock ?? t("cards.unlimited") },
					{ key: "days", label: t("cards.days"), cell: (row) => row.default_duration_days ?? t("cards.unlimited") },
					{ key: "classes", label: t("cards.classes"), wideOnly: true, cell: (row) => row.template_id ? data?.templates.find((template) => template.id === row.template_id)?.name ?? row.template_id : t("cards.all") },
				]} />}
			</>} />
			{data && (dialog === "new" || dialog === "edit") && <TypeForm cardType={dialog === "edit" ? selected : undefined} templates={data.templates}
				onClose={() => setDialog(undefined)} onSaved={async (id) => { setSelectedId(id); await refresh(); }} />}
			{selected && dialog === "disable" && <FormDialog title={t("cards.disable")} text={t("cards.disableText")} submit="cards.disable" tone="bad"
				onClose={() => setDialog(undefined)} onSubmit={async () => { await api.memberships.deactivateType(selected.id); await refresh(); return t("cards.saved"); }} />}
		</>
	);
}
