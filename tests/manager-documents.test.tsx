import { afterEach, beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { dom } from "./support/dom";
import { fake, host, open, press, settle, setupSite, submit, text, type } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();
beforeAll(async () => {
	await import("../src/features/manager/console");
});
const confirm = dom.confirm;
afterEach(() => {
	dom.confirm = confirm;
});

async function openScreen(screen: "documents" | "settings") {
	fake.session = fakeSession();
	fake.canEnter = true;
	fake.permissions = ["product_documents.manage", "product.cancellation_policy.update", "users.read"];
	await open(`#/manage/${screen}`);
}
const openTerms = () => act(async () => host.querySelector<HTMLButtonElement>("tbody button")!.click());
const content = () => host.querySelector<HTMLTextAreaElement>('textarea[name="content"]')!;
async function write(value: string) {
	Object.getOwnPropertyDescriptor(dom.HTMLTextAreaElement.prototype, "value")!.set!.call(content(), value);
	await act(async () => {
		content().dispatchEvent(new dom.Event("input", { bubbles: true }) as unknown as Event);
	});
}
const draft = { revision: 3, title: "Terms", content_markdown: "Old draft", effective_at: null };

test("publishing saves the text first, then sends the revision and version it holds", async () => {
	fake.drafts = { "terms:he": draft };
	fake.published = { "terms:he": "version-1" };
	await openScreen("documents");
	await openTerms();
	await write("New text");
	await press("Publish new version");
	await settle();
	expect(fake.writes.map(([call]) => call)).toEqual(["documents.saveDraft"]);
	await press("Publish");
	await settle();

	expect(fake.writes).toEqual([
		["documents.saveDraft", { documentType: "terms", locale: "he", title: "Terms", contentMarkdown: "New text", effectiveAt: null, expectedRevision: 3 }],
		["documents.publishDraft", { documentType: "terms", locale: "he", expectedDraftRevision: 4, expectedActiveVersionId: "version-1" }],
	]);
});

test("a document changed elsewhere is not overwritten, and what was typed stays until the newer one is asked for", async () => {
	fake.drafts = { "terms:he": draft };
	fake.refusals = { "documents.saveDraft": "conflict" };
	await openScreen("documents");
	await openTerms();
	await write("Mine");
	await press("Publish new version");
	await settle();

	expect(fake.writes).toHaveLength(1);
	expect(content().value).toBe("Mine");
	expect(text()).toContain("changed somewhere else");
	expect(host.querySelector("dialog")).toBeNull();

	fake.drafts = { "terms:he": { ...draft, revision: 9, content_markdown: "Theirs" } };
	dom.confirm = () => false;
	await press("Load the newer draft");
	await settle();
	expect(content().value).toBe("Mine");

	dom.confirm = () => true;
	await press("Load the newer draft");
	expect(content().value).toBe("Theirs");
});

test("unsaved text is not left without asking, by language or by address", async () => {
	fake.published = { "terms:he": "version-1" };
	await openScreen("documents");
	await openTerms();
	expect(content().value).toBe("Published text");
	await write("Unsaved");
	let asked = 0;
	dom.confirm = () => (asked++, false);
	await press("English");
	await act(async () => {
		dom.location.hash = "#/manage/settings";
		await new Promise((resolve) => setTimeout(resolve, 10));
	});

	expect(asked).toBe(2);
	expect(content().value).toBe("Unsaved");
	expect(dom.location.hash).toBe("#/manage/documents");

	dom.confirm = () => true;
	await press("English");
	expect(content().value).toBe("");
});

test("the cancellation cutoff is changed, and only managers are listed", async () => {
	fake.users = [
		{ user_id: "1", email: "eden@example.com", display_name: "Eden", role: "manager", scope: "product" },
		{ user_id: "2", email: "dancer@example.com", display_name: "Noa", role: "user", scope: "product" },
	];
	await openScreen("settings");
	expect(text()).toContain("Eden");
	expect(text()).not.toContain("Noa");
	await type("hours", "24");
	await submit();

	expect(fake.writes).toEqual([["product.updateCancellationPolicy", { registrationCancellationCutoffHours: 24 }]]);
});
