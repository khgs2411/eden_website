// The whole site rendered against the fake ClassKit, for the page tests.
import { afterEach, beforeAll, mock } from "bun:test";
import { act } from "react";
import type { Root } from "react-dom/client";
import { dom } from "./dom";
import { createFakeClassKit } from "./fake-class-kit";

// Bun runs this helper again for each test file but keeps the app's modules, so what the app holds lives on the global.
const shared = globalThis as unknown as { site?: { fake: ReturnType<typeof createFakeClassKit>; loads: { classKit: number; scrolledTo: string[] } } };
export const { fake, loads } = (shared.site ??= { fake: createFakeClassKit(), loads: { classKit: 0, scrolledTo: [] as string[] } });
mock.module("../../src/lib/class-kit", () => {
	loads.classKit += 1;
	return { classKit: fake.client };
});
dom.HTMLElement.prototype.scrollIntoView = function () {
	loads.scrolledTo.push(this.id);
};
Object.assign(dom, { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });

const { createRoot } = await import("react-dom/client");
const { default: App } = await import("../../src/App");
const { default: i18n } = await import("../../src/i18n");
let root: Root | null = null;
export let host: HTMLElement;

/** Each test file calls this: hooks registered by an import would reach only the first file that imports it. */
export function setupSite() {
	beforeAll(async () => {
		await i18n.changeLanguage("en");
	});
	afterEach(async () => {
		await unmount();
		dom.localStorage.clear();
		dom.sessionStorage.clear();
		dom.location.hash = "";
		fake.reset();
		loads.scrolledTo = [];
	});
}

async function unmount() {
	if (!root) return;
	await act(async () => root!.unmount());
	root = null;
	dom.document.body.innerHTML = "";
}

export async function settle() {
	await act(async () => new Promise((resolve) => setTimeout(resolve, 10)));
}
export async function open(hash: string) {
	await unmount();
	dom.location.hash = hash;
	host = document.createElement("div");
	document.body.append(host);
	root = createRoot(host);
	await act(async () => root!.render(<App />));
	await settle();
}
export async function go(hash: string) {
	await act(async () => {
		dom.location.hash = hash;
	});
	await settle();
}
export const heading = () => host.querySelector("h1")?.textContent;
export const text = () => host.textContent ?? "";

/** Presses the last button with this label: the page's, when the header holds one too. */
export async function press(label: string) {
	const button = Array.from(host.querySelectorAll("button")).findLast((item) => item.textContent === label || item.getAttribute("aria-label") === label);
	if (!button) throw new Error(`No button "${label}"`);
	await act(async () => button.click());
	await settle();
}
export async function type(name: string, value: string) {
	const input = host.querySelector<HTMLInputElement>(`input[name="${name}"]`);
	if (!input) throw new Error(`No input "${name}"`);
	// React ignores a value set through its own tracked setter.
	Object.getOwnPropertyDescriptor(dom.HTMLInputElement.prototype, "value")!.set!.call(input, value);
	await act(async () => {
		input.dispatchEvent(new dom.Event("input", { bubbles: true }) as unknown as Event);
	});
}
export async function tick() {
	await act(async () => host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click());
}
export async function submit() {
	await act(async () => {
		host.querySelector("form")!.dispatchEvent(new dom.Event("submit", { bubbles: true, cancelable: true }) as unknown as Event);
	});
	await settle();
}
