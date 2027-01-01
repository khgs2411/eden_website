import { useProductContext, type MembershipGrant, type MembershipType } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { addDays, fromIsrael, israelToday, toIsrael } from "@/lib/israel-time";
import { usable } from "@/features/cards/card";
import { buttonClass } from "../button";
import { fullDate } from "../dates";
import { control, Labelled, TextField } from "../fields";
import { FormDialog } from "../form-dialog";
import { Failed, Loading } from "../screen-state";
import { useLoad } from "../use-load";

export function CustomerCard({ customerId }: { customerId: string }) {
	const { t, i18n } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const api = client!.management.memberships;
	const canManage = capabilities.permissions.includes("memberships.manage");
	const canAdjust = capabilities.permissions.includes("memberships.adjust_stock");
	const [dialog, setDialog] = useState<"give" | "plus" | "minus" | "revoke">();
	const load = useCallback(async () => {
		const [types, grants, ledger] = await Promise.all([api.listTypes(), api.listCustomerGrants(customerId), api.listLedger({ customerId, limit: 100 })]);
		return { now: Date.now(), types: types.membership_types, card: grants.membership_grants.find((grant) => grant.status === "active"), ledger: ledger.membership_ledger };
	}, [api, customerId]);
	const { data, failure, refresh, retry } = useLoad(load);
	const card = data?.card;
	const cardType = data?.types.find((type) => type.id === card?.membership_type_id);
	const date = (value: string) => fullDate(toIsrael(value).date, i18n.resolvedLanguage!);
	const entries = card?.remaining_stock ?? t("cards.unlimited");
	return <section className="mt-6">
		<h3 className="font-display text-xl font-bold">{t("customerCard.title")}</h3>
		{failure && <Failed message={t(failure)} onRetry={retry} />}
		{!data && !failure && <Loading />}
		{data && <>
			{card ? <div className="mt-3 grid grid-cols-[minmax(5rem,auto)_1fr] border border-border">
				<div className="flex flex-col items-center justify-center border-e-2 border-dashed border-border p-3 text-center">
					<strong className="font-display text-3xl">{card.remaining_stock ?? "∞"}</strong>
					<span className="text-sm">{t(card.remaining_stock === null ? "cards.unlimited" : "customerCard.remaining")}</span>
				</div>
				<div className="min-w-0 p-4">
				<h4 className="font-display text-xl font-bold">{cardType?.name}</h4>
				<p>{card.valid_until ? t("customerCard.until", { date: date(card.valid_until) }) : t("customerCard.noEnd")}</p>
				{!usable(card, data.now) && <p className="font-semibold">{t(Date.parse(card.valid_from) > data.now ? "customerCard.future" : card.valid_until && Date.parse(card.valid_until) < data.now ? "customerCard.expired" : "customerCard.used")}</p>}
				{card.total_stock !== null && card.remaining_stock !== null && card.valid_until !== null && <div className="mt-3 flex flex-wrap gap-1" aria-hidden="true">
					{Array.from({ length: Math.max(card.total_stock, card.remaining_stock) }, (_, i) => <span key={i} className={`size-3 rounded-full border border-foreground ${i < Math.max(0, card.total_stock! - card.remaining_stock!) ? "bg-accent-foreground" : ""}`} />)}
				</div>}
			</div></div> : <p>{t("customerCard.none")}</p>}
			<div className="mt-3 flex flex-wrap gap-2">
				{canManage && <button className={buttonClass("go")} onClick={() => setDialog("give")}>{t(card ? "customerCard.replace" : "customerCard.give")}</button>}
				{card && card.remaining_stock !== null && canAdjust && <>
					<button className={buttonClass()} onClick={() => setDialog("plus")}>{t("customerCard.plus")}</button>
					<button className={buttonClass()} disabled={card.remaining_stock === 0} onClick={() => setDialog("minus")}>{t("customerCard.minus")}</button>
				</>}
				{card && canManage && <button className={buttonClass("bad")} onClick={() => setDialog("revoke")}>{t("customerCard.revoke")}</button>}
			</div>
			<h3 className="mt-6 font-display text-xl font-bold">{t("customerCard.history")}</h3>
			{data.ledger.filter((row) => row.event_type !== "class_registration" || row.stock_delta !== 0).map((row) => <div key={row.id} className="flex flex-wrap justify-between gap-2 border-b border-border py-2">
				<span>{date(row.created_at)}</span><span>{t("customerCard.event." + row.event_type)} {row.class && `${row.class.name} · ${date(row.class.starts_at)}`}</span><bdi>{row.stock_delta > 0 ? "+" : ""}{row.stock_delta}</bdi>
			</div>)}
			{dialog === "give" && <GiveCard customerId={customerId} card={card} types={data.types.filter((type) => type.status === "active")} onClose={() => setDialog(undefined)} refresh={refresh} />}
			{card && dialog && dialog !== "give" && <FormDialog title={t("customerCard." + dialog)} submit={"customerCard." + dialog}
				text={dialog === "revoke" ? t("customerCard.lost", { entries }) : undefined} tone={dialog === "revoke" ? "bad" : "go"}
				onClose={() => setDialog(undefined)} onSubmit={async () => {
					if (dialog === "revoke") await api.revoke(card.id);
					else await api.adjustStock({ membershipGrantId: card.id, stockDelta: dialog === "plus" ? 1 : -1 });
					await refresh();
					return t("cards.saved");
				}} />}
		</>}
	</section>;
}

function GiveCard({ customerId, card, types, onClose, refresh }: { customerId: string; card?: MembershipGrant; types: MembershipType[]; onClose: () => void; refresh: () => Promise<unknown> }) {
	const { t } = useTranslation("manager");
	const api = useProductContext().client!.management.memberships;
	const [typeId, setTypeId] = useState(types[0]?.id ?? "");
	const type = types.find((row) => row.id === typeId);
	const end = (type?: MembershipType) => type?.default_duration_days ? addDays(israelToday(), type.default_duration_days - 1) : "";
	const [until, setUntil] = useState(end(type));
	return <FormDialog title={t(card ? "customerCard.replace" : "customerCard.give")} submit="save" onClose={onClose}
		text={card ? t("customerCard.lost", { entries: card.remaining_stock ?? t("cards.unlimited") }) : undefined}
		onSubmit={async () => {
			if (!type) throw new Error("Missing card type");
			const validUntil = until ? new Date(Date.parse(fromIsrael(addDays(until, 1), "00:00")) - 1).toISOString() : null;
			await api.setForCustomer({ customerId, membershipTypeId: type.id, validUntil });
			await refresh();
			return t("cards.saved");
		}}>
		<Labelled label={t("cards.type")} wide><select required name="type" className={control} value={typeId} onChange={(event) => {
			setTypeId(event.target.value); setUntil(end(types.find((row) => row.id === event.target.value)));
		}}><option value="" disabled>{t("cards.type")}</option>{types.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></Labelled>
		{type?.default_duration_days !== null && type && <TextField name="until" label={t("customerCard.validUntil")} type="date" required min={israelToday()} value={until} onChange={(event) => setUntil(event.target.value)} />}
	</FormDialog>;
}
