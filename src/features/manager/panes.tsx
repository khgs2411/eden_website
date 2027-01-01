// A screen's list with the chosen item's detail beside it. A narrow screen shows one of the two.
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { buttonClass } from "./button";

const pane = "min-h-0 min-w-0 overflow-auto px-3.5 pt-4.5 pb-10 min-[1000px]:px-7 min-[1000px]:pt-6.5";

export function Panes({ list, detail, onBack }: { list: ReactNode; detail?: ReactNode; onBack: () => void }) {
	const { t } = useTranslation("manager");
	const open = !!detail;
	const opener = useRef<HTMLElement | null>(null);
	// Read before the detail's own effects move focus into it.
	useLayoutEffect(() => {
		if (open) opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
	}, [open]);
	// Closing the detail goes back to the row that opened it, once the list shows again.
	useEffect(() => {
		if (open) return;
		opener.current?.focus();
		opener.current = null;
	}, [open]);
	return (
		<div className={cn("grid min-h-0 grid-cols-[minmax(0,1fr)]", open && "min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(430px,.82fr)]")}>
			<div className={cn(pane, open ? "hidden min-[1000px]:block" : "max-w-[860px]")}>{list}</div>
			{open && (
				<section className={cn(pane, "min-[1000px]:border-s-2 min-[1000px]:border-dashed min-[1000px]:border-foreground/30")}>
					<button type="button" className={cn(buttonClass(), "mb-4 min-[1000px]:hidden")} onClick={onBack}>
						{t("back")}
					</button>
					{detail}
				</section>
			)}
		</div>
	);
}
