// The cancellation cutoff, and who manages the site.
import { useProductContext } from "@class-kit/react";
import { useCallback, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../button";
import { FailureLine } from "../failure-line";
import { control } from "../fields";
import { Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { useAction } from "../use-action";
import { useLoad } from "../use-load";
import { useToast } from "../use-toast";

/** A year, the longest cutoff ClassKit keeps. */
const MOST_HOURS = 8760;

export function SettingsScreen() {
	const { t } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management;
	const readsUsers = capabilities.permissions.includes("users.read");
	const toast = useToast();
	const { busy, failure, run } = useAction();

	const load = useCallback(async () => {
		const [policy, users] = await Promise.all([api.product.getCancellationPolicy(), readsUsers ? api.users.list().then((answer) => answer.users) : null]);
		return {
			hours: policy.registration_cancellation_cutoff_hours,
			// The list holds dancers too.
			managers: users
				?.filter((user) => user.role === "manager" || user.scope === "platform")
				.map((user) => ({ id: user.user_id, name: user.display_name || user.email })),
		};
	}, [api, readsUsers]);
	const { data, failure: unread, refresh, retry } = useLoad(load);

	function save(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const hours = Number(new FormData(event.currentTarget).get("hours"));
		void run(async () => {
			await api.product.updateCancellationPolicy({ registrationCancellationCutoffHours: hours });
			toast(t("settings.saved"));
			await refresh();
		});
	}

	return (
		<div className="min-h-0 overflow-auto px-3.5 pt-4.5 pb-10 min-[1000px]:px-7 min-[1000px]:pt-6.5">
			<div className="max-w-[720px]">
				<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("settings.title")}</h1>
				{!data && !unread && <Loading />}
				{unread && <Failed message={t(unread)} onRetry={retry} />}
				{data && (
					<>
						<h2 className="mt-4 mb-2 font-display text-[1.35rem] font-bold">{t("settings.cutoffTitle")}</h2>
						<form className="flex flex-wrap items-center gap-2.5" onSubmit={save}>
							<label className="flex flex-wrap items-center gap-2.5">
								{t("settings.before")}
								<input className={`${control} w-24!`} name="hours" type="number" min={0} max={MOST_HOURS} required defaultValue={data.hours} />
								{t("settings.after")}
							</label>
							<button type="submit" className={buttonClass("go")} disabled={busy}>
								{t("save")}
							</button>
						</form>
						<FailureLine failure={failure} />
						<p className="mt-2 text-sm text-muted-foreground">{t("settings.note")}</p>
						{data.managers && (
							<>
								<h2 className="mt-9 font-display text-[1.35rem] font-bold">{t("settings.managers")}</h2>
								<Table
									rows={data.managers}
									columns={[
										{ key: "name", label: t("fields.name"), cell: (manager) => manager.name },
										{ key: "role", label: t("settings.role"), cell: () => t("settings.manager") },
									]}
								/>
							</>
						)}
					</>
				)}
			</div>
		</div>
	);
}
