import { useTranslation } from "react-i18next";
import { toIsrael } from "@/lib/israel-time";
import { getCustomerName } from "../customers/customer-name";
import { fullDate } from "../dates";
import { Failed, Loading } from "../screen-state";
import type { useHolders } from "./use-holders";

export function Holders({ typeId, holders }: { typeId: string; holders: ReturnType<typeof useHolders> }) {
	const { t, i18n } = useTranslation("manager");
	const rows = holders.data?.filter(({ card }) => card.membership_type_id === typeId);
	return <section className="mt-6">
		<h3 className="font-display text-xl font-bold">{t("cards.holders")}</h3>
		{holders.failure && <Failed message={t(holders.failure)} onRetry={holders.retry} />}
		{!holders.data && !holders.failure && <Loading />}
		{rows && !rows.length && <p className="text-muted-foreground">{t("cards.noHolders")}</p>}
		{rows?.map(({ customer, card }) => <div key={customer.customerId} className="flex flex-wrap justify-between gap-2 border-b border-border py-3">
			<a href={`#/manage/customers?customer=${encodeURIComponent(customer.customerId)}`} className="underline">{getCustomerName(customer)}</a>
			<span>{card.remaining_stock ?? t("cards.unlimited")}</span>
			<span>{card.valid_until ? fullDate(toIsrael(card.valid_until).date, i18n.resolvedLanguage!) : t("cards.unlimited")}</span>
		</div>)}
	</section>;
}
