import { useTranslation } from "react-i18next";
import { PageHead } from "@/components/ui/page-head";
import { punchCards, singlePrices, whatsappUrl } from "@/data/site";
import { useBooking } from "@/features/booking/booking-context";
import { CardSpots } from "@/features/cards/card-ticket";
import { pageHref } from "@/lib/page";

const messageUrl = (text: string) => `${whatsappUrl}?text=${encodeURIComponent(text)}`;

export function PricingPage() {
	const { t } = useTranslation();
	return (
		<section className="grid content-start gap-8 px-5 pb-12 pt-24">
			<PageHead poster title={t("pricing.title")} subtitle={t("pricing.payment")} />
			<PunchCards />
			<SinglePrices />
		</section>
	);
}

/** The shekel sign is set smaller than its number. */
function Price({ amount }: { amount: number }) {
	const { t } = useTranslation();
	const parts = t("pricing.price", { amount }).split(/(\s?₪)/);
	return <bdi>{parts.map((part) => (part.endsWith("₪") ? <small key={part}>{part}</small> : part))}</bdi>;
}

function PunchCards() {
	const { t } = useTranslation();
	const booking = useBooking();
	const grant = booking?.signedIn && booking.card.kind === "loaded" ? booking.card.grant : null;
	return (
		<section aria-labelledby="cards-heading">
			<h2 id="cards-heading" className="mb-3 font-display text-2xl font-bold uppercase">
				{t("pricing.cardsTitle")}
			</h2>
			<div className="punch-sheet">
				<table>
					<thead>
						<tr>
							<th scope="col">{t("pricing.entries")}</th>
							<th scope="col">{t("pricing.perClass")}</th>
							<th scope="col">{t("pricing.total")}</th>
						</tr>
					</thead>
					<tbody>
						{punchCards.map(({ entries, perEntry, validMonths }) => {
							const total = entries * perEntry;
							const name = t("pricing.cardName", { count: entries });
							const left = grant?.total_stock === entries ? grant.remaining_stock : null;
							return (
								<tr key={entries}>
									<th scope="row">
										<span className="punch-name">{name}</span>
										<span className="punch-note">{validMonths === null ? t("pricing.singleClass") : t("pricing.validMonths", { count: validMonths })}</span>
										<div aria-hidden={left === null}>
											<CardSpots total={entries} remaining={left ?? entries} />
										</div>
										{left !== null && (
											<a href={pageHref("profile")} className="mt-3 flex flex-wrap items-center gap-2 text-sm underline">
												<span className="stamp stamp-ink">{t("pricing.yourCard")}</span> {t("pricing.left", { count: left })}
											</a>
										)}
									</th>
									<td>
										<bdi>{t("pricing.price", { amount: perEntry })}</bdi>
									</td>
									<td className="punch-tear">
										<Price amount={total} />
										<a
											className="punch-act"
											href={messageUrl(t("pricing.buyMessage", { card: t("pricing.cardAsk", { count: entries }), price: t("pricing.price", { amount: total }) }))}
											target="_blank"
											rel="noreferrer"
											aria-label={t("pricing.buyLabel", { card: name, price: t("pricing.price", { amount: total }) })}
										>
											{t("pricing.buy")}
										</a>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
				<p className="punch-foot">{t("pricing.cardsFoot")}</p>
			</div>
		</section>
	);
}

function SingleAction({ action }: { action: (typeof singlePrices)[number]["action"] }) {
	const { t } = useTranslation();
	switch (action.kind) {
		case "register":
			return (
				<a className="punch-act" href={pageHref("lessons")}>
					{t("pricing.register")}
				</a>
			);
		case "ticket":
			return (
				<a className="punch-act" href={action.href} target="_blank" rel="noreferrer">
					{t("booking.external")}
				</a>
			);
		case "message":
			return (
				<a className="punch-act" href={messageUrl(t("pricing.privateMessage"))} target="_blank" rel="noreferrer">
					{t("pricing.message")}
				</a>
			);
	}
}

function SinglePrices() {
	const { t } = useTranslation();
	return (
		<section aria-labelledby="single-heading">
			<h2 id="single-heading" className="mb-3 font-display text-2xl font-bold uppercase">
				{t("pricing.singleTitle")}
			</h2>
			<div className="punch-sheet punch-plain">
				<table>
					<thead>
						<tr>
							<th scope="col">{t("pricing.class")}</th>
							<th scope="col">{t("pricing.who")}</th>
							<th scope="col">{t("pricing.total")}</th>
						</tr>
					</thead>
					{singlePrices.map(({ id, location, action, prices }) => (
						<tbody key={id}>
							{prices.map(({ who, amount }, index) => (
								<tr key={who}>
									{index === 0 && (
										<th scope="rowgroup" rowSpan={prices.length}>
											<span className="punch-name">{t(`pricing.single.${id}`)}</span>
											{location && <span className="punch-note">{t(`locations.${location}`)}</span>}
											<SingleAction action={action} />
										</th>
									)}
									<td>{t(`pricing.audience.${who}`)}</td>
									<td className="punch-tear">{amount === null ? <span className="block whitespace-normal text-sm leading-tight">{t("pricing.arranged")}</span> : <Price amount={amount} />}</td>
								</tr>
							))}
						</tbody>
					))}
				</table>
			</div>
		</section>
	);
}
