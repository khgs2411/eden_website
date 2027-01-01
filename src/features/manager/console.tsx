// The console's frame: it fills the window, with the menu beside the screen, or above it on a narrow one.
import "./copy";
import { useProductContext } from "@class-kit/react";
import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { pageHref, type ManagerPage } from "@/lib/page";
import { cn } from "@/lib/utils";
import { SCREENS } from "./screens";
import { useLoad } from "./use-load";
import { PendingCountRefresh } from "./requests/pending-count";
import { ToastProvider } from "./toast";

const item =
	"flex min-h-[42px] shrink-0 items-center rounded px-2.5 font-semibold whitespace-nowrap hover:bg-muted min-[1000px]:py-1.5 min-[1000px]:whitespace-normal";

export function Console({ page, theme, onThemeToggle }: { page: ManagerPage; theme: string; onThemeToggle: () => void }) {
	const { t } = useTranslation("manager");
	const { client, capabilities } = useProductContext();
	const canReadRequests = capabilities.permissions.includes("registrations.manage");
	const loadPending = useCallback(
		async () => (canReadRequests ? (await client!.management.registrations.listPending()).registrations.length : 0),
		[client, canReadRequests],
	);
	const { data: pendingCount, refresh: refreshPending } = useLoad(loadPending);
	const screens = SCREENS.filter((screen) => capabilities.permissions.includes(screen.permission));
	// "#/manage" and a screen this account may not see both open the first one it may.
	const current = screens.find((screen) => screen.page === page) ?? screens[0];
	const currentLink = useRef<HTMLAnchorElement>(null);
	useEffect(() => {
		// The narrow menu scrolls sideways, so its current screen is brought into view.
		currentLink.current?.scrollIntoView({ block: "nearest", inline: "center" });
	}, [current?.page]);
	return (
		<ToastProvider>
			<PendingCountRefresh.Provider value={refreshPending}>
				<div className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] min-[1000px]:grid-cols-[200px_minmax(0,1fr)] min-[1000px]:grid-rows-[minmax(0,1fr)]">
					<nav
						aria-label={t("screens")}
						className="flex gap-1 overflow-x-auto border-b border-border px-3.5 py-2.5 min-[1000px]:flex-col min-[1000px]:overflow-x-visible min-[1000px]:overflow-y-auto min-[1000px]:border-e min-[1000px]:border-b-0 min-[1000px]:pt-6.5 min-[1000px]:pb-4.5">
						<p className="hidden px-2.5 pb-3 font-display text-[1.35rem] font-bold min-[1000px]:block">{t("brand")}</p>
						{screens.map((screen) => (
							<a
								key={screen.page}
								ref={screen === current ? currentLink : undefined}
								href={pageHref(screen.page)}
								aria-current={screen === current ? "page" : undefined}
								className={cn(item, screen === current && "bg-foreground text-background hover:bg-foreground")}>
								{t(screen.label)}
								{screen.page === "manage/requests" && !!pendingCount && (
									<span className="ms-auto rounded bg-accent-foreground px-1.5 text-sm text-background">{pendingCount}</span>
								)}
							</a>
						))}
						<div className="flex gap-1 min-[1000px]:mt-auto min-[1000px]:flex-col">
							<button type="button" className={cn(item, "text-start text-base")} onClick={onThemeToggle}>
								{t(theme === "dark" ? "lightMode" : "darkMode")}
							</button>
							<a className={item} href="#home">
								{t("toSite")}
							</a>
						</div>
					</nav>
					{current ? <current.Component theme={theme} /> : <p className="px-5 py-15 text-center text-muted-foreground">{t("nothing")}</p>}
				</div>
			</PendingCountRefresh.Provider>
		</ToastProvider>
	);
}
