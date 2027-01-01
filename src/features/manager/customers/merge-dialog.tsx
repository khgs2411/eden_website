import { isCustomerMergeApiError, useProductContext, type Customer, type CustomerMergePreview, type MergeCustomersInput } from "@class-kit/react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Note } from "@/components/ui/note";
import { getCustomerName } from "./customer-name";
import { buttonClass } from "../button";
import { ConsoleDialog } from "../dialog";
import { control, Labelled } from "../fields";
import { FailureLine } from "../failure-line";
import { failureKey } from "../failure";
import { CustomerList } from "./customer-list";

const FIELDS = ["displayName", "contactEmail", "phoneNumber"] as const;

export function MergeDialog({ survivor, onClose, onSaved }: { survivor: Customer; onClose: () => void; onSaved: (customer: Customer) => void }) {
	const { t } = useTranslation("manager");
	const api = useProductContext().client!.management.customers;
	const [preview, setPreview] = useState<CustomerMergePreview>();
	const [failure, setFailure] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);
	const [unknown, setUnknown] = useState(false);
	const request = useRef<MergeCustomersInput | null>(null);
	const running = useRef(false);

	async function load(customer: Customer) {
		request.current = null;
		setUnknown(false);
		setPreview(undefined);
		setFailure(null);
		try {
			const result = await api.previewMerge({ sourceCustomerId: customer.customerId, survivorCustomerId: survivor.customerId });
			setPreview(result.mergePreview);
		} catch (error) { setFailure(failureKey(error, "errors.load")); }
	}

	async function merge(form: FormData) {
		if (!preview || running.current) return;
		running.current = true;
		setBusy(true);
		setFailure(null);
		try {
			if (!request.current && Date.parse(preview.expiresAt) <= Date.now()) {
				await load(preview.source);
				return;
			}
			const choose = (field: typeof FIELDS[number]): { selection: "source" | "survivor" } => {
				const { sourceValue, survivorValue } = preview.fieldComparisons[field];
				if (sourceValue && !survivorValue) return { selection: "source" };
				return { selection: form.get(field) === "source" ? "source" : "survivor" };
			};
			const input = request.current ?? {
				sourceCustomerId: preview.source.customerId, survivorCustomerId: survivor.customerId,
				previewToken: preview.previewToken, idempotencyKey: crypto.randomUUID(),
				fieldResolutions: {
					displayName: choose("displayName"), contactEmail: choose("contactEmail"), phoneNumber: choose("phoneNumber"),
					metadata: { conflicts: Object.fromEntries(preview.fieldComparisons.metadata.conflicts.map(({ key }) => [key, { selection: "survivor" as const }])) },
				},
			};
			request.current = input;
			const result = await api.merge(input);
			onSaved(result.customer);
			onClose();
		} catch (error) {
			const code = (error as { code?: string })?.code;
			if (code === "merge_preview_stale" || (isCustomerMergeApiError(error) && error.code === "merge_conflict" && error.details.reason === "concurrent_activity")) {
				await load(preview.source);
				setFailure("customerMerge.stale");
			} else if (code === "customer_merged") {
				const result = await api.get(isCustomerMergeApiError(error) && error.code === "customer_merged" ? error.details.survivorCustomerId : survivor.customerId);
				onSaved(result.customer);
				onClose();
			} else if (code === "merge_conflict" || code === "merge_recipient_strategy_missing" || code === "forbidden" || code === "bad_request") {
				request.current = null;
				setFailure(failureKey(error, "errors.save"));
			} else {
				setUnknown(true);
				setFailure("customerMerge.unknown");
			}
		} finally { running.current = false; setBusy(false); }
	}

	return <ConsoleDialog title={t("customerMerge.title")} onClose={() => { if (!busy && !unknown) onClose(); }}>
		{preview && <p className="mb-4 font-semibold">{t("customerMerge.direction", { source: getCustomerName(preview.source), survivor: getCustomerName(preview.survivor) })}</p>}
		<FailureLine failure={failure} />
		{!preview && <>
			<p>{t("customerMerge.pick")}</p>
			{busy ? <p role="status">{t("loading")}</p> : <CustomerList unlinkedOnly onSelect={(customer) => {
				if (running.current) return;
				running.current = true; setBusy(true);
				void load(customer).finally(() => { running.current = false; setBusy(false); });
			}} />}
		</>}
		{preview && <form key={preview.previewToken} className="grid grid-cols-1 gap-4" onSubmit={(event) => { event.preventDefault(); void merge(new FormData(event.currentTarget)); }}>
			<p>{t("customerMerge.moves", { registrations: preview.movementCounts.classRegistrations, cards: preview.movementCounts.membershipGrants, history: preview.movementCounts.membershipLedger })}</p>
			{FIELDS.map((field) => {
				const comparison = preview.fieldComparisons[field];
				const { sourceValue, survivorValue } = comparison;
				if (!sourceValue || !survivorValue || sourceValue === survivorValue) {
					const value = survivorValue || sourceValue;
					return value ? <p key={field}>{t("customerMerge." + field)}: <bdi>{value}</bdi></p> : null;
				}
				return <Labelled key={field} label={t("customerMerge." + field)}>
					<select name={field} className={control} defaultValue="survivor" disabled={unknown || busy}>
						{comparison.allowedSelections.includes("survivor") && <option value="survivor">{comparison.survivorValue || "—"}</option>}
						{comparison.allowedSelections.includes("source") && <option value="source">{comparison.sourceValue || "—"}</option>}
					</select>
				</Labelled>;
			})}
			{preview.fieldComparisons.metadata.conflicts.map((conflict) => <p key={conflict.key}>{conflict.key}: {JSON.stringify(conflict.survivor.value)}</p>)}
			{preview.membershipResolution.sourceGrant && preview.membershipResolution.survivorGrant && <Note error>{t("customerMerge.lost", { name: preview.membershipResolution.sourceGrant.membershipType.name, entries: preview.membershipResolution.sourceGrant.remainingStock ?? t("cards.unlimited") })}</Note>}
			<p>{t("customerMerge.irreversible")}</p>
			<button className={buttonClass("bad")} disabled={busy} type="submit">{t(unknown ? "retry" : "customerMerge.title")}</button>
		</form>}
	</ConsoleDialog>;
}
