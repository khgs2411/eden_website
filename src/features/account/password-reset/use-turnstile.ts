import { useEffect, useRef, useState } from "react";

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Cloudflare's published test key, which always passes. Local development only. */
const TEST_SITE_KEY = "1x00000000000000000000AA";

type Turnstile = {
	render(
		container: HTMLElement,
		options: {
			sitekey: string;
			appearance: "interaction-only";
			theme: "light" | "dark";
			size: "flexible";
			language: string;
			"response-field": false;
			callback: (token: string) => void;
			"expired-callback": () => void;
			"error-callback": () => void;
		},
	): string;
	reset(widgetId: string): void;
	remove(widgetId: string): void;
};

declare global {
	interface Window {
		turnstile?: Turnstile;
	}
}

type Check = { kind: "checking" } | { kind: "passed"; token: string } | { kind: "unavailable" };

let loading: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
	if (window.turnstile) return Promise.resolve(window.turnstile);
	loading ??= new Promise<Turnstile>((resolve, reject) => {
		const script = document.createElement("script");
		const fail = () => {
			script.remove();
			loading = undefined;
			reject(new Error("Turnstile did not load"));
		};
		script.addEventListener("load", () => (window.turnstile ? resolve(window.turnstile) : fail()));
		script.addEventListener("error", fail);
		script.src = SCRIPT_URL;
		script.async = true;
		document.head.append(script);
	});
	return loading;
}

/** Cloudflare's bot check. Render `container`; a passed check holds a token that is good for one request. */
export function useTurnstile(language: string) {
	const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || (import.meta.env.DEV ? TEST_SITE_KEY : "");
	const [container, setContainer] = useState<HTMLDivElement | null>(null);
	const [check, setCheck] = useState<Check>({ kind: "checking" });
	const widget = useRef<{ api: Turnstile; id: string } | null>(null);

	useEffect(() => {
		if (!container) return;
		let current = true;
		const report = (next: Check) => current && setCheck(next);
		const fail = () => report({ kind: "unavailable" });
		report({ kind: "checking" });
		(siteKey ? loadTurnstile() : Promise.reject(new Error("No Turnstile site key")))
			.then((api) => {
				if (!current) return;
				const id = api.render(container, {
					sitekey: siteKey,
					appearance: "interaction-only",
					theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
					size: "flexible",
					language,
					"response-field": false,
					callback: (token) => report({ kind: "passed", token }),
					"expired-callback": () => report({ kind: "checking" }),
					"error-callback": fail,
				});
				widget.current = { api, id };
			})
			.catch(fail);
		return () => {
			current = false;
			widget.current?.api.remove(widget.current.id);
			widget.current = null;
		};
	}, [container, language, siteKey]);

	return {
		container: setContainer,
		token: check.kind === "passed" ? check.token : null,
		unavailable: check.kind === "unavailable",
		reset() {
			setCheck({ kind: "checking" });
			widget.current?.api.reset(widget.current.id);
		},
	};
}
