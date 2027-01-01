// One template, its actions and its weekly times.
import { useProductContext, type ClassTemplate } from "@class-kit/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { openPage } from "@/lib/page";
import { buttonClass } from "../button";
import { ClassForm } from "../classes/class-form";
import { selectOnOpen } from "../classes/selection";
import { FormDialog } from "../form-dialog";
import { Tag } from "../tag";
import { RuleCard } from "./rule-card";
import { RuleForm } from "./rule-form";
import { TemplateForm } from "./template-form";
import { lengthOf, type Rule } from "./template-model";

type Dialog = "edit" | "oneOff" | "off" | "rule" | null;

type Props = {
	template: ClassTemplate;
	/** Its weekly times; `null` when the account may not manage them. */
	rules: Rule[] | null;
	onChanged: () => Promise<unknown>;
};

export function TemplateDetail({ template, rules, onChanged }: Props) {
	const { t } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const [dialog, setDialog] = useState<Dialog>(null);
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);

	const active = template.status === "active";
	const close = () => setDialog(null);
	const rows = [
		[t("fields.place"), template.default_location],
		[t("fields.length"), lengthOf(template)],
		[t("fields.places"), template.default_capacity],
		[t("fields.policy"), t(`policy.${template.default_registration_policy}`)],
	].filter(([, value]) => value);

	return (
		<div className="grid justify-items-start gap-4">
			<h2 ref={heading} tabIndex={-1} className="font-display text-[1.8rem] leading-tight font-bold">
				{template.name}
			</h2>
			{!active && <Tag tone="dash">{t("templates.inactive")}</Tag>}
			{template.description && <p className="whitespace-pre-line text-muted-foreground">{template.description}</p>}
			<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
				{rows.map(([label, value]) => (
					<div key={String(label)} className="contents">
						<dt className="text-muted-foreground">{label}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>
			<div className="flex flex-wrap gap-2.5">
				<button type="button" className={buttonClass()} onClick={() => setDialog("edit")}>
					{t("templates.edit")}
				</button>
				{active && capabilities.permissions.includes("classes.create") && (
					<button type="button" className={buttonClass()} onClick={() => setDialog("oneOff")}>
						{t("templates.oneOff")}
					</button>
				)}
				{active && (
					<button type="button" className={buttonClass("bad")} onClick={() => setDialog("off")}>
						{t("templates.off")}
					</button>
				)}
			</div>
			{rules && (
				<section className="mt-2 w-full">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<h3 className="font-display text-xl font-bold">{t("weekly.title")}</h3>
						{active && (
							<button type="button" className={buttonClass("go")} onClick={() => setDialog("rule")}>
								{t("weekly.new")}
							</button>
						)}
					</div>
					{rules.map((rule) => (
						<RuleCard key={rule.id} rule={rule} onChanged={onChanged} />
					))}
					{!rules.length && <p className="mt-2 text-muted-foreground">{t("weekly.none")}</p>}
				</section>
			)}
			{dialog === "edit" && <TemplateForm template={template} onSaved={onChanged} onClose={close} />}
			{dialog === "oneOff" && (
				<ClassForm
					templates={[template]}
					templateId={template.id}
					onClose={close}
					onSaved={(classId) => {
						selectOnOpen(classId);
						openPage("manage/classes");
					}}
				/>
			)}
			{dialog === "off" && (
				<FormDialog
					title={t("templates.offTitle")}
					text={t("templates.offText")}
					submit="templates.off"
					tone="bad"
					onClose={close}
					onSubmit={async () => {
						await client!.management.templates.deactivate(template.id);
						await onChanged();
						return t("templates.switchedOff");
					}}
				/>
			)}
			{dialog === "rule" && <RuleForm template={template} onSaved={onChanged} onClose={close} />}
		</div>
	);
}
