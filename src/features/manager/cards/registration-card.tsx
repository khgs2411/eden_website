import { useProductContext, type ManagementRegistrationSummary } from "@class-kit/react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { covers, usable } from "@/features/cards/card";
import { Failed, Loading } from "../screen-state";
import { useLoad } from "../use-load";

export function RegistrationCard({ row, templateId }: { row: ManagementRegistrationSummary; templateId: string | null }) {
	const { t } = useTranslation("manager");
	const { client } = useProductContext();
	const api = client!.management.memberships;
	const load = useCallback(async () => {
		const [types, grants] = await Promise.all([api.listTypes(), api.listCustomerGrants(row.customerId)]);
		const card = grants.membership_grants.find((grant) => usable(grant));
		const type = types.membership_types.find((type) => type.id === card?.membership_type_id);
		return { card, type };
	}, [api, row.customerId]);
	const { data, failure, retry } = useLoad(load);
	if (failure) return <Failed message={t(failure)} onRetry={retry} />;
	if (!data) return <Loading />;
	if (!data.card || !data.type) return <>{t("customerCard.noCard")}</>;
	if (!covers(data.type, templateId)) return <>{t("customerCard.notCovered")}</>;
	return <>
		{data.card.remaining_stock === null ? t("cards.unlimited") : t("customerCard.balance", { remaining: data.card.remaining_stock, total: data.card.total_stock })}
		{row.registrationStatus === "pending" && row.membershipGrantId !== data.card.id && <p className="text-sm text-muted-foreground">{t("customerCard.late")}</p>}
	</>;
}
