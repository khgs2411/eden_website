import { useProductContext, type ManagementRegistrationSummary } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../button";
import { FailureLine } from "../failure-line";
import { usePendingCountRefresh } from "./pending-count";
import { useAction } from "../use-action";

export function RegistrationActions({
	row,
	remove = false,
	onChanged,
}: {
	row: ManagementRegistrationSummary;
	remove?: boolean;
	onChanged: () => Promise<unknown>;
}) {
	const { t } = useTranslation("manager");
	const { client } = useProductContext();
	const api = client!.management.registrations;
	const refreshPending = usePendingCountRefresh();
	const { busy, failure, run } = useAction();
	const act = (action: () => Promise<unknown>) =>
		run(async () => {
			try {
				await action();
			} finally {
				await Promise.all([onChanged(), refreshPending()]);
			}
		});
	return (
		<div className="grid gap-1">
			<div className="flex flex-wrap gap-1">
				{remove ? (
					<button
						type="button"
						className={buttonClass()}
						disabled={busy}
						onClick={() => void act(() => api.deregisterCustomer({ classId: row.classId, customerId: row.customerId }))}>
						{t("requests.remove")}
					</button>
				) : (
					<>
						<button type="button" className={buttonClass("go")} disabled={busy} onClick={() => void act(() => api.approve(row.id))}>
							{t("requests.approve")}
						</button>
						{row.registrationStatus === "pending" && (
							<button type="button" className={buttonClass()} disabled={busy} onClick={() => void act(() => api.reject(row.id))}>
								{t("requests.decline")}
							</button>
						)}
					</>
				)}
			</div>
			<FailureLine failure={failure} />
		</div>
	);
}

export function RegistrationName({ row }: { row: ManagementRegistrationSummary }) {
	return (
		<>
			<strong>{row.customer?.displayName ?? row.user?.displayName}</strong>
			<div className="text-sm text-muted-foreground">
				<bdi>{row.customer?.phoneNumber ?? row.customer?.contactEmail ?? row.user?.email}</bdi>
			</div>
		</>
	);
}
