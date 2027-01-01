import { useProductContext } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../button";
import { Panes } from "../panes";
import { Empty, Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { Tag } from "../tag";
import { useLoad } from "../use-load";
import { TemplateDetail } from "./template-detail";
import { TemplateForm } from "./template-form";
import { ruleSummary, shownRules } from "./template-model";

export function TemplatesScreen() {
	const { t, i18n } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management;
	const schedules = capabilities.permissions.includes("schedules.manage");
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [showOff, setShowOff] = useState(false);
	const [creating, setCreating] = useState(false);

	const load = useCallback(async () => {
		const [{ templates }, rules] = await Promise.all([
			api.templates.list(),
			schedules ? api.schedules.list().then((answer) => shownRules(answer.schedules)) : [],
		]);
		return { templates, rules };
	}, [api, schedules]);
	const { data, failure, refresh, retry } = useLoad(load);

	const language = i18n.resolvedLanguage!;
	const selected = data?.templates.find((template) => template.id === selectedId);
	const rows = data?.templates.filter((template) => showOff || template.status === "active" || template.id === selected?.id) ?? [];
	const rulesOf = (templateId: string) => data!.rules.filter((rule) => rule.template_id === templateId);

	return (
		<>
			<Panes
				onBack={() => setSelectedId(null)}
				detail={
					selected && <TemplateDetail key={selected.id} template={selected} rules={schedules ? rulesOf(selected.id) : null} onChanged={refresh} />
				}
				list={
					<>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("templates.title")}</h1>
							<button type="button" className={buttonClass("go")} disabled={!data} onClick={() => setCreating(true)}>
								{t("templates.new")}
							</button>
						</div>
						{data?.templates.some((template) => template.status !== "active") && (
							<label className="mt-4 flex min-h-10 w-fit cursor-pointer items-center gap-2">
								<input
									type="checkbox"
									className="size-4.5 accent-accent-foreground"
									checked={showOff}
									onChange={(event) => setShowOff(event.target.checked)}
								/>
								{t("templates.showOff")}
							</label>
						)}
						{!data && !failure && <Loading />}
						{failure && <Failed message={t(failure)} onRetry={retry} />}
						{data && !data.templates.length && (
							<Empty title={t("templates.emptyTitle")}>
								<p className="mt-2 text-muted-foreground">{t("templates.emptyText")}</p>
								<button type="button" className={`${buttonClass("go")} mt-4`} onClick={() => setCreating(true)}>
									{t("templates.first")}
								</button>
							</Empty>
						)}
						{rows.length > 0 && (
							<Table
								rows={rows}
								selected={selected?.id}
								onSelect={(template) => setSelectedId(template.id)}
								columns={[
									{
										key: "name",
										label: t("fields.template"),
										cell: (template) => (
											<>
												<span className="font-semibold">{template.name}</span>{" "}
												{template.status !== "active" && <Tag tone="dash">{t("templates.inactive")}</Tag>}
												<span className="block text-sm font-normal text-muted-foreground">{template.default_location}</span>
											</>
										),
									},
									{ key: "places", label: t("fields.places"), wideOnly: true, cell: (template) => template.default_capacity },
									{
										key: "repeats",
										label: t("templates.repeats"),
										cell: (template) =>
											rulesOf(template.id).length ? (
												rulesOf(template.id).map((rule) => (
													<div key={rule.id}>
														{ruleSummary(rule, language)}{" "}
														{rule.status === "paused" && <span className="text-muted-foreground">({t("templates.paused")})</span>}
													</div>
												))
											) : (
												<span className="text-muted-foreground">{t("templates.notRecurring")}</span>
											),
									},
								]}
							/>
						)}
					</>
				}
			/>
			{creating && (
				<TemplateForm
					onClose={() => setCreating(false)}
					onSaved={async (templateId) => {
						setSelectedId(templateId);
						await refresh();
					}}
				/>
			)}
		</>
	);
}
