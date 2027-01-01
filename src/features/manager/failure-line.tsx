import { useTranslation } from "react-i18next";

export function FailureLine({ failure }: { failure: string | null | undefined }) {
	const { t } = useTranslation("manager");
	if (!failure) return null;
	return (
		<p role="alert" className="text-red-500">
			{t(failure)}
		</p>
	);
}
