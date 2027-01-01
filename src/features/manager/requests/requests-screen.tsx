import { RegistrationCard } from "../cards/registration-card";
import { useProductContext } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { toIsrael } from "@/lib/israel-time";
import { buttonClass } from "../button";
import { dayMonth } from "../dates";
import { Empty, Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { useLoad } from "../use-load";
import { RegistrationActions, RegistrationName } from "./registration-actions";

export function RequestsScreen() {
	const { t, i18n } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management;
	const [handled, setHandled] = useState(false);
	const load = useCallback(async () => {
		if (handled) {
			const now = Date.now();
			const recent = new Date(now - 30 * 86400000).toISOString();
			const ranges = [180, 90].map((days) => ({
				start: new Date(now - days * 86400000).toISOString(),
				end: new Date(now - (days - 90) * 86400000 + (days === 90 ? 1 : 0)).toISOString(),
			}));
			const history = await Promise.all(
				ranges.flatMap((range) => [api.registrations.listHistory({ range }), api.registrations.listRegistered({ range })]),
			);
			return {
				rows: history
					.flatMap((result) => result.registrations)
					.filter((row) => row.registrationStatus !== "pending" && row.updatedAt >= recent)
					.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
				classes: [],
			};
		}
		const { registrations } = await api.registrations.listPending();
		const classes = await Promise.all(
			[...new Set(registrations.map((row) => row.classId))].map((id) => api.classes.get(id).then((result) => result.class)),
		);
		return { rows: registrations.toSorted((a, b) => a.createdAt.localeCompare(b.createdAt)), classes };
	}, [api, handled]);
	const { data, failure, refresh, retry } = useLoad(load);
	return (
		<section className="min-h-0 overflow-auto px-3.5 pt-4.5 pb-10 min-[1000px]:px-7 min-[1000px]:pt-6.5">
			<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("requests.title")}</h1>
			<div className="mt-4 flex gap-2">
				{[false, true].map((value) => (
					<button
						key={String(value)}
						type="button"
						className={buttonClass(handled === value ? "go" : undefined)}
						aria-pressed={handled === value}
						onClick={() => setHandled(value)}>
						{t(value ? "requests.handled" : "requests.waiting")}
					</button>
				))}
			</div>
			{!data && !failure && <Loading />}
			{failure && <Failed message={t(failure)} onRetry={retry} />}
			{data && !data.rows.length && <Empty title={t("requests.empty")}>{null}</Empty>}
			{data && !!data.rows.length && (
				<Table
					rows={data.rows}
					columns={[
						{ key: "name", label: t("fields.name"), cell: (row) => <RegistrationName row={row} /> },
						{
							key: "class",
							label: t("classes.one"),
							cell: (row) => (
								<>
									{row.class?.name}
									{row.class && (
										<div className="text-sm text-muted-foreground">
											<bdi>
												{dayMonth(toIsrael(row.class.startsAt).date, i18n.resolvedLanguage!)} {toIsrael(row.class.startsAt).time}
											</bdi>
										</div>
									)}
								</>
							),
						},
						...(!handled && capabilities.permissions.includes("memberships.read") ? [{ key: "card", label: t("customerCard.title"), cell: (row: typeof data.rows[number]) => <RegistrationCard row={row} templateId={data.classes.find((lesson) => lesson.id === row.classId)?.template_id ?? null} /> }] : []),
						handled
							? { key: "state", label: t("state"), cell: (row) => t("customers." + row.registrationStatus) }
							: {
									key: "places",
									label: t("requests.left"),
									wideOnly: true,
									cell: (row) => {
										const lesson = data.classes.find((item) => item.id === row.classId);
										return lesson ? lesson.capacity - (lesson.registeredUsersCount ?? 0) : null;
									},
								},
						{
							key: "actions",
							label: "",
							cell: (row) =>
								!handled || (row.registrationStatus === "rejected" && row.class && Date.parse(row.class.startsAt) > Date.now()) ? (
									<RegistrationActions row={row} onChanged={refresh} />
								) : null,
						},
					]}
				/>
			)}
		</section>
	);
}
