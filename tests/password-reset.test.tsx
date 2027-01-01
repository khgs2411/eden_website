import { beforeEach, expect, test } from "bun:test";
import { fake, heading, host, open, setupSite, submit, text, type } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();

process.env.VITE_TURNSTILE_SITE_KEY = "site-key";
beforeEach(() => {
	window.turnstile = { render: (_container, options) => (options.callback("bot-token"), "widget"), reset() {}, remove() {} };
});

const saveButton = () => host.querySelector<HTMLButtonElement>('button[type="submit"]');

async function askForLink() {
	await open("#/forgot");
	await type("email", "dancer@example.com");
	await submit();
}

async function choose(password: string, repeated = password) {
	await type("password", password);
	await type("repeated", repeated);
	await submit();
}

test("asking for a link sends the email, the bot check and the address to come back to", async () => {
	await askForLink();
	expect(text()).toContain("If there's an account with this email");
	expect(fake.resetRequests).toEqual([
		{ email: "dancer@example.com", locale: "en", turnstileToken: "bot-token", resetUrl: `${window.location.origin}${window.location.pathname}#/reset` },
	]);
});

test("each refusal of a link request has its own message", async () => {
	const messages = {
		rate_limited: "Too many requests",
		turnstile_failed: "security check didn't pass",
		email_unavailable: "Email can't be sent",
	} as const;
	for (const [status, message] of Object.entries(messages)) {
		fake.resetAnswer = status as keyof typeof messages;
		await askForLink();
		expect(text()).toContain(message);
	}
});

test("a password that is too short, too long in bytes or not repeated is refused", async () => {
	fake.resetToken = "emailed-token";
	await open("#/reset");
	await choose("short");
	expect(text()).toContain("too short");
	await choose("ש".repeat(37));
	expect(text()).toContain("too long");
	await choose("long-enough", "long-enough!");
	expect(text()).toContain("don't match");
	expect(fake.calls).not.toContain("completePasswordReset");
});

test("a saved password ends the session here and leads to sign-in", async () => {
	fake.resetToken = "emailed-token";
	await open("#/reset");
	await choose("long-enough");
	expect(heading()).toBe("Password saved");
	expect(fake.calls).toContain("signOut");
});

test("an expired or used link offers a new one", async () => {
	fake.resetToken = "old-token";
	fake.completeAnswer = "reset_token_invalid";
	await open("#/reset");
	await choose("long-enough");
	expect(text()).toContain("expired or has already been used");
	expect(text()).toContain("Ask for a new link");
	expect(saveButton()).toBeNull();
});

test("a reset link stays open for someone whose session was ended", async () => {
	fake.setSession(fakeSession());
	fake.revoked = true;
	fake.resetToken = "emailed-token";
	await open("#/reset");
	expect(window.location.hash).toBe("#/reset");
	expect(saveButton()).not.toBeNull();
});
