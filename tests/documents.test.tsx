import { expect, test } from "bun:test";
import { fake, heading, open, press, setupSite, submit, text, tick, type } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();

const accepted = (documentType: string, documentVersion = 1) => ({ documentType, documentLocale: "en", documentVersion, context: "signup" });

test("a document page shows the published text in the page's language, or says there is none", async () => {
	await open("#/terms");
	expect(text()).toContain("Text of terms 1");
	expect(text()).toContain("version 1");
	fake.documents.health_declaration = { he: 1 };
	await open("#/health");
	expect(text()).toContain("The health declaration is not published yet.");
});

test("sign-up is closed while the terms are unpublished", async () => {
	fake.documents.terms = {};
	await open("#/auth");
	await press("Sign up");
	expect(text()).toContain("Sign-up is closed for now");
	expect(document.querySelector("form")).toBeNull();
});

test("the tick at sign-up is recorded once the account is active", async () => {
	await open("#/auth");
	await press("Sign up");
	await tick();
	await type("email", "new@example.com");
	await type("password", "long-enough");
	await submit();
	expect(heading()).toBe("Personal area");
	expect(fake.acceptances.filter((item) => item.documentType === "terms")).toEqual([accepted("terms")]);
});

test("someone signed in with no recorded acceptance accepts before going on", async () => {
	fake.setSession(fakeSession());
	await open("#/profile");
	expect(text()).not.toContain("dancer@example.com");
	await tick();
	await press("Accept and continue");
	expect(text()).toContain("dancer@example.com");
	expect(fake.acceptances).toEqual([{ ...accepted("terms"), context: "details" }]);
});

test("any accepted terms version counts", async () => {
	fake.setSession(fakeSession());
	fake.acceptances.push(accepted("terms"));
	fake.documents.terms = { en: 2 };
	await open("#/profile");
	expect(text()).toContain("dancer@example.com");
});

test("the health declaration is signed in the personal area, and a newer version offers to sign again", async () => {
	fake.setSession(fakeSession());
	fake.acceptances.push(accepted("terms"));
	await open("#/profile");
	await tick();
	await press("Sign the declaration");
	expect(text()).toContain("You have signed the current health declaration (version 1).");
	fake.documents.health_declaration = { en: 2 };
	await open("#/profile");
	expect(text()).toContain("A newer one is published");
	await tick();
	await press("Sign the declaration");
	expect(text()).toContain("(version 2)");
});
