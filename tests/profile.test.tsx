import { beforeEach, expect, test } from "bun:test";
import { fake, heading, host, open, setupSite, submit, text, type } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();
beforeEach(() => {
	fake.setSession(fakeSession());
	fake.acceptances.push({ documentType: "terms", documentLocale: "en", documentVersion: 1, context: "signup" });
});

const value = (name: string) => host.querySelector<HTMLInputElement>(`input[name="${name}"]`)!.value;

test("a first sign-in asks for a name, required, and a phone number, optional", async () => {
	fake.profile.display_name = null;
	await open("#/profile");
	expect(heading()).toBe("What should I call you?");
	await type("name", "  ");
	await submit();
	expect(text()).toContain("Enter your name.");
	await type("name", "Noa");
	await submit();
	expect(heading()).toBe("Hi, Noa");
	expect(fake.profile.phone_number).toBeNull();
});

test("the personal area shows the email read-only and saves name, phone and birth date", async () => {
	await open("#/profile");
	expect(value("email")).toBe("dancer@example.com");
	expect(host.querySelector<HTMLInputElement>('input[name="email"]')!.readOnly).toBe(true);
	await type("name", "Dana L");
	await type("phone", "050-0000000");
	await type("birthDate", "2001-05-04");
	await submit();
	expect(text()).toContain("Profile saved");
	expect(fake.profile).toEqual({ display_name: "Dana L", phone_number: "050-0000000", metadata: { birth_date: "2001-05-04" } });
});

test("a future birth date is refused", async () => {
	await open("#/profile");
	await type("birthDate", "2999-01-01");
	await submit();
	expect(text()).toContain("can't be in the future");
	expect(fake.profile.metadata).toEqual({});
});

test("a failed save keeps what was typed and offers to try again", async () => {
	await open("#/profile");
	await type("name", "Typed");
	fake.profileSaveFails = true;
	await submit();
	expect(text()).toContain("Saving didn't work.");
	expect(text()).toContain("Try again");
	expect(value("name")).toBe("Typed");
});
