// How registrations are approved. The values are ClassKit's.
import type { RegistrationPolicy } from "@class-kit/react";
import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { control, Labelled } from "./fields";

export function PolicyField({ current, ...select }: ComponentProps<"select"> & { current?: RegistrationPolicy }) {
	const { t } = useTranslation("manager");
	const offered: RegistrationPolicy[] = ["approval_required", "member_auto_approve"];
	// A value set elsewhere is kept as it is rather than silently changed by saving.
	if (current && !offered.includes(current)) offered.push(current);
	return (
		<Labelled label={t("fields.policy")} wide>
			<select className={control} {...select}>
				{offered.map((policy) => (
					<option key={policy} value={policy}>
						{t(`policy.${policy}`)}
					</option>
				))}
			</select>
		</Labelled>
	);
}
