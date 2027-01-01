import { getCustomerName } from "../customers/customer-name";
import { useProductContext, type ManagementRegistrationSummary } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { FormDialog } from "../form-dialog";
import { buttonClass } from "../button";
import { FailureLine } from "../failure-line";
import { usePendingCountRefresh } from "./pending-count";
import { useAction } from "../use-action";

export function RegistrationActions({
	row,
	remove = false,
	className,
	onChanged,
}: {
	row: ManagementRegistrationSummary;
	remove?: boolean;
	className?: string;
	onChanged: () => Promise<unknown>;
}) {
	const { t } = useTranslation("manager");
	const { client } = useProductContext();
	const api = client!.management.registrations;
	const refreshPending = usePendingCountRefresh();
	const { busy, failure, run } = useAction();
	const [confirm, setConfirm] = useState(false);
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
						onClick={() => setConfirm(true)}>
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
			{confirm && (
				<FormDialog
					title={t("requests.removeTitle")}
					text={t("requests.removeText", { person: getCustomerName(row.customer, row.user), className })}
					submit="requests.remove"
					tone="bad"
					onClose={() => setConfirm(false)}
					onSubmit={async () => {
						await api.deregisterCustomer({ classId: row.classId, customerId: row.customerId });
						await Promise.all([onChanged(), refreshPending()]);
						return t("requests.removed");
					}}
				/>
			)}
		</div>
	);
}

export function RegistrationName({ row }: { row: ManagementRegistrationSummary }) {
	return (
		<>
			<strong>{getCustomerName(row.customer, row.user)}</strong>
			<div className="text-sm text-muted-foreground">
				<bdi>{row.customer?.phoneNumber ?? row.customer?.contactEmail ?? row.user?.email}</bdi>
			</div>
		</>
	);
}
