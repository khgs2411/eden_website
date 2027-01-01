import { useEffect, useRef } from "react";

/** A native modal dialog that follows `open`, keeps the page behind it still, and gives focus back on closing. */
export function useModal(open: boolean) {
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		if (!open) return;
		const element = dialog.current!;
		const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const overflow = document.body.style.overflow;
		element.showModal();
		document.body.style.overflow = "hidden";
		return () => {
			element.close();
			document.body.style.overflow = overflow;
			previous?.focus();
		};
	}, [open]);
	return dialog;
}
