import { useProductContext } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { addDays, israelToday, toIsrael } from "@/lib/israel-time";
import { pageHref } from "@/lib/page";
import { cn } from "@/lib/utils";
import { buttonClass } from "../button";
import { dayMonth, weekday } from "../dates";
import { Panes } from "../panes";
import { Empty, Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { useLoad } from "../use-load";
import { ClassDetail } from "./class-detail";
import { ClassForm } from "./class-form";
import { pastRange, upcomingRange, weekStart, type Lesson } from "./class-model";
import { ClassTag } from "./class-tag";
import { takeSelection } from "./selection";

export function ClassesScreen() {
	const { t, i18n } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management;
	const readsTemplates = capabilities.permissions.includes("templates.manage");
	const [past, setPast] = useState(false);
	const [showCancelled, setShowCancelled] = useState(false);
	const [selectedId, setSelectedId] = useState(takeSelection);
	const [creating, setCreating] = useState(false);

	const load = useCallback(async () => {
		const [{ classes }, templates] = await Promise.all([
			api.classes.list({ range: past ? pastRange() : upcomingRange(), fields: ["registeredUsersCount"] }),
			readsTemplates ? api.templates.list().then((answer) => answer.templates) : [],
		]);
		const ordered = classes.toSorted((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
		return { classes: past ? ordered.reverse() : ordered, templates };
	}, [api, past, readsTemplates]);
	const { data, failure, refresh, retry } = useLoad(load);

	const language = i18n.resolvedLanguage!;
	const selected = data?.classes.find((lesson) => lesson.id === selectedId);
	const rows = data?.classes.filter((lesson) => showCancelled || lesson.lifecycle_status !== "cancelled" || lesson.id === selected?.id) ?? [];
	const dateOf = (lesson: Lesson) => toIsrael(lesson.starts_at).date;
	const thisWeek = weekStart(israelToday());
	const week = (lesson: Lesson) => {
		const start = weekStart(dateOf(lesson));
		return start === thisWeek ? t("classes.thisWeek") : `\u2066${dayMonth(start, language)} - ${dayMonth(addDays(start, 6), language)}\u2069`;
	};
	const tab = (value: boolean, label: string) => (
		<button
			type="button"
			aria-pressed={past === value}
			className={cn(buttonClass(), past === value && "border-foreground bg-foreground text-background hover:bg-foreground")}
			onClick={() => {
				setPast(value);
				setSelectedId(null);
			}}>
			{t(label)}
		</button>
	);

	return (
		<>
			<Panes
				onBack={() => setSelectedId(null)}
				detail={selected && <ClassDetail key={selected.id} lesson={selected} onChanged={refresh} onDeleted={deleted} />}
				list={
					<>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("classes.title")}</h1>
							{capabilities.permissions.includes("classes.create") && (
								<button type="button" className={buttonClass("go")} disabled={!data} onClick={() => setCreating(true)}>
									{t("classes.new")}
								</button>
							)}
						</div>
						<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
							<div className="flex gap-1.5">
								{tab(false, "classes.upcoming")}
								{tab(true, "classes.past")}
							</div>
							<label className="flex min-h-10 cursor-pointer items-center gap-2">
								<input
									type="checkbox"
									className="size-4.5 accent-accent-foreground"
									checked={showCancelled}
									onChange={(event) => setShowCancelled(event.target.checked)}
								/>
								{t("classes.showCancelled")}
							</label>
						</div>
						{!data && !failure && <Loading />}
						{failure && <Failed message={t(failure)} onRetry={retry} />}
						{data && !rows.length && (
							<Empty title={t(past ? "classes.noPast" : "classes.emptyTitle")}>
								{!past && t("classes.emptyText")}
								{!past && readsTemplates && !data.templates.length && (
									<a className={cn(buttonClass("go"), "mx-auto mt-4 flex w-fit items-center")} href={pageHref("manage/templates")}>
										{t("classes.firstTemplate")}
									</a>
								)}
							</Empty>
						)}
						{!!rows.length && (
							<Table
								rows={rows}
								selected={selected?.id}
								onSelect={(lesson) => setSelectedId(lesson.id)}
								group={week}
								columns={[
									{
										key: "date",
										label: t("fields.date"),
										cell: (lesson) => (
											<span className="whitespace-nowrap">
												{dayMonth(dateOf(lesson), language)}{" "}
												<span className="text-sm font-normal text-muted-foreground">{weekday(dateOf(lesson), language)}</span>
											</span>
										),
									},
									{ key: "time", label: t("classes.time"), cell: (lesson) => toIsrael(lesson.starts_at).time },
									{
										key: "class",
										label: t("classes.one"),
										cell: (lesson) => (
											<>
												<span className="font-semibold">{lesson.name}</span>
												<span className="block text-sm text-muted-foreground">{lesson.location}</span>
											</>
										),
									},
									{ key: "places", label: t("fields.places"), wideOnly: true, cell: (lesson) => lesson.capacity },
									{ key: "registered", label: t("requests.registered"), cell: (lesson) => lesson.registeredUsersCount ?? 0 },
									{ key: "state", label: t("state"), cell: (lesson) => <ClassTag lesson={lesson} /> },
								]}
							/>
						)}
					</>
				}
			/>
			{creating && data && (
				<ClassForm
					templates={data.templates}
					onClose={() => setCreating(false)}
					onSaved={async (classId) => {
						setPast(false);
						setSelectedId(classId);
						await refresh();
					}}
				/>
			)}
		</>
	);

	async function deleted() {
		setSelectedId(null);
		await refresh();
	}
}
