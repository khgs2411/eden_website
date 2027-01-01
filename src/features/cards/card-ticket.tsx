import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/note";
import { useBooking } from "@/features/booking/booking-context";
import { ISRAEL_ZONE } from "@/lib/israel-time";

export function CardSpots({ total, remaining, hero = false }: { total: number; remaining: number; hero?: boolean }) {
	const { t } = useTranslation();
	return (
		<span role="img" aria-label={t("cards.used", { used: total - remaining, total })} className={`flex flex-wrap gap-1.5 ${hero ? "justify-end" : "max-w-36 mt-2"}`}>
			{Array.from({ length: total }, (_, index) => (
				<span key={index} className={`rounded-full border border-current ${hero ? "size-3" : "size-4"} ${(hero ? index < remaining : index < total - remaining) ? "bg-current" : ""}`} />
			))}
		</span>
	);
}

export function DancerCard() {
	const { t, i18n } = useTranslation();
	const booking = useBooking();
	const card = booking?.card;
	if (!card || card.kind === "loading") return <p role="status">{t("account.loading")}</p>;
	if (card.kind === "failed") return <Note error>{t("cards.failed")} <Button variant="outline" onClick={booking?.reload}>{t("account.retry")}</Button></Note>;
	const grant = card.grant;
	if (!grant) return <Note>{t("cards.empty")}</Note>;
	const counted = grant.remaining_stock !== null && grant.total_stock !== null;
	return (
		<article className="admit transform-none grid grid-cols-[6.5rem_minmax(0,1fr)]">
			<div className="flex flex-col items-center justify-center border-e-2 border-dashed border-black/35 px-2 py-4 text-center font-bold">
				<span className="font-display text-3xl">{counted ? grant.remaining_stock : "∞"}</span>
				<span className="text-sm">{t(counted ? "cards.remaining" : "cards.unlimited")}</span>
			</div>
			<div className="min-w-0 p-4">
				<h2 className="font-display text-xl font-bold">{grant.type.name}</h2>
				<p className="text-sm">{grant.type.template_id === null ? t("cards.allClasses") : card.classNames.join(", ") || t("cards.selectedClasses")}</p>
				<p className="text-sm">{grant.valid_until ? t("cards.validUntil", { date: new Intl.DateTimeFormat(i18n.resolvedLanguage, { dateStyle: "medium", timeZone: ISRAEL_ZONE }).format(new Date(grant.valid_until)) }) : t("cards.noExpiry")}</p>
				{grant.total_stock !== null && grant.remaining_stock !== null && <CardSpots total={grant.total_stock} remaining={grant.remaining_stock} />}
			</div>
		</article>
	);
}
