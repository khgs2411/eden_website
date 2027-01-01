import type { ProductChangeRequestStatus } from "@class-kit/react";
import { useTranslation } from "react-i18next";
import { Tag } from "../tag";

/** Filled while there is still something to happen with the request. */
export function StatusTag({ status }: { status: ProductChangeRequestStatus }) {
	const { t } = useTranslation("manager");
	const pending = status === "open" || status === "in_progress";
	return <Tag tone={pending ? "hot" : "plain"}>{t(`changes.status.${status}`)}</Tag>;
}
