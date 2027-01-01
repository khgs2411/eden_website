import { expect, test } from "bun:test";
import { fake, heading, open, press, settle, text, type, submit, tick, setupSite } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();

test("the methods and the sign-up tab show only when the product allows them", async () => {
	for (const [google, email, mode] of [
		[true, true, "open"],
		[false, true, "invite_only"],
		[true, false, "open"],
	] as const) {
		fake.product = { google_oauth_enabled: google, email_password_enabled: email, auth_mode: mode };
		await open("#/auth");
		expect(text().includes("Continue with Google")).toBe(google);
		expect(document.querySelector('input[type="password"]') !== null).toBe(email);
		expect(text().includes("Sign up")).toBe(mode === "open");
	}
});

test("neither method creates an account until the terms box is ticked", async () => {
	await open("#/auth");
	await press("Sign up");
	await type("email", "new@example.com");
	await type("password", "long-enough");
	await submit();
	await press("Sign up with Google");
	expect(text()).toContain("Accept the terms before creating the account.");
	expect(fake.calls).toEqual([]);
	await tick();
	await submit();
	expect(fake.calls).toEqual(["signUp new@example.com"]);
});

test("each failure has its own message, a thrown one included", async () => {
	await open("#/auth");
	await type("email", "a@example.com");
	await type("password", "long-enough");
	const cases = [
		["Invalid login credentials", "The email or password is incorrect."],
		["A user with this email already exists.", "There is already an account with this email."],
		["boom", "Something went wrong."],
		[new Error("offline"), "Something went wrong."],
	] as const;
	for (const [failure, message] of cases) {
		fake.failure = failure;
		await submit();
		expect(text()).toContain(message);
	}
});

test("signing in lands in the personal area, which signs out", async () => {
	await open("#/auth");
	fake.acceptances.push({ documentType: "terms", documentLocale: "en", documentVersion: 1, context: "signup" });
	await type("email", "dancer@example.com");
	await type("password", "long-enough");
	await submit();
	await settle();
	expect(heading()).toBe("Personal area");
	await press("Sign out");
	await settle();
	expect(heading()).toBe("You're not signed in yet");
});

test("a session ClassKit ended asks for a new sign-in", async () => {
	fake.setSession(fakeSession());
	fake.revoked = true;
	await open("#/profile");
	await settle();
	expect(heading()).toBe("Sign in");
	expect(text()).toContain("Your session has ended.");
});
