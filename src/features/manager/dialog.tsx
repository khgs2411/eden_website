import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useModal } from "@/components/ui/use-modal";
import { buttonClass } from "./button";

export function ConsoleDialog({ title, children, onClose, open = true }: { title: string; children: ReactNode; onClose: () => void; open?: boolean }) {
	const { t } = useTranslation("manager");
	const dialog = useModal(open);
	const heading = useId();
	return (
		<dialog
			ref={dialog}
			aria-labelledby={heading}
			className="m-auto max-h-[88vh] w-[min(620px,calc(100vw-24px))] overflow-auto rounded-md border border-border bg-background p-6.5 text-foreground backdrop:bg-black/60"
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}>
			<header className="mb-5 flex items-center justify-between gap-4">
				<h2 id={heading} className="min-w-0 flex-1 font-display text-[1.6rem] font-bold">
					{title}
				</h2>
				<button type="button" className={buttonClass()} onClick={onClose}>
					{t("close")}
				</button>
			</header>
			{children}
		</dialog>
	);
}
