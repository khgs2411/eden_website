import { Window } from "happy-dom";

// One window for every test file: React and i18next keep the one they first saw.
export const dom = new Window({ url: "http://localhost:5175" });
Object.assign(globalThis, {
	window: dom,
	document: dom.document,
	HTMLElement: dom.HTMLElement,
	Element: dom.Element,
	Node: dom.Node,
	Event: dom.Event,
	// Bun's own FormData reads nothing from a form.
	FormData: dom.FormData,
	MouseEvent: dom.MouseEvent,
	KeyboardEvent: dom.KeyboardEvent,
	MutationObserver: dom.MutationObserver,
	IntersectionObserver: dom.IntersectionObserver,
	localStorage: dom.localStorage,
	sessionStorage: dom.sessionStorage,
	IS_REACT_ACT_ENVIRONMENT: true,
});
// DOM emulation does not implement modal top-layer behavior; browser QA remains required.
dom.HTMLDialogElement.prototype.showModal = function () {
	this.open = true;
};
dom.HTMLDialogElement.prototype.close = function () {
	this.open = false;
};
