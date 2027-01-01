import { useTranslation } from "react-i18next";

export function ChangesScreen() {
	const { t } = useTranslation("manager");
	return (
		<div className="min-h-0 overflow-auto px-3.5 pt-4.5 pb-10 min-[1001px]:px-7 min-[1001px]:pt-6.5">
			<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("changes.title")}</h1>
		</div>
	);
}
