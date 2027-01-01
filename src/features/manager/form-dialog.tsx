// A dialog that writes. A refused write keeps the dialog and what was typed.
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "./button";
import { ConsoleDialog } from "./dialog";
import { failureKey } from "./failure";
import { FailureLine } from "./failure-line";
import { useToast } from "./use-toast";

type Props = {
	title: string;
	text?: ReactNode;
	submit: string;
	tone?: "go" | "bad";
	/** Writes, and answers with the confirmation to show. */
	onSubmit: (data: FormData) => Promise<string>;
	onClose: () => void;
	children?: ReactNode;
};

export function FormDialog({ title, text, submit, tone = "go", onSubmit, onClose, children }: Props) {
	const { t } = useTranslation("manager");
	const toast = useToast();
	const [busy, setBusy] = useState(false);
	const [failure, setFailure] = useState<string | null>(null);
	const sending = useRef(false);

	async function send(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sending.current) return;
		sending.current = true;
		setBusy(true);
		setFailure(null);
		try {
			toast(await onSubmit(new FormData(event.currentTarget)));
			onClose();
		} catch (error) {
			setFailure(failureKey(error, "errors.save"));
			sending.current = false;
			setBusy(false);
		}
	}

	return (
		<ConsoleDialog title={title} onClose={() => !sending.current && onClose()}>
			<form className="grid gap-4" onSubmit={(event) => void send(event)}>
				{text && <p className="text-muted-foreground">{text}</p>}
				{children && <div className="grid gap-3 sm:grid-cols-2">{children}</div>}
				<FailureLine failure={failure} />
				<div className="flex justify-end">
					<button type="submit" className={buttonClass(tone)} disabled={busy}>
						{t(submit)}
					</button>
				</div>
			</form>
		</ConsoleDialog>
	);
}
