import { beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { fake, host, open, press, setupSite, text, type, settle } from "./support/app";
import { fakeSession } from "./support/fake-class-kit";

setupSite();
beforeAll(async () => {
	await import("../src/features/account/account-root");
	await import("../src/features/manager/console");
});

test("only permitted managers can manage the team, assign the manager and user roles, and never remove themselves", async () => {
	fake.session = fakeSession("eden");
	fake.canEnter = true;
	fake.users = [
		{ user_id: "eden", email: "eden@example.com", display_name: "Eden", role: "manager", scope: "product" },
		{ user_id: "noa", email: "noa@example.com", display_name: "Noa", role: "user", scope: "product" },
		{ user_id: "other", email: "other@example.com", display_name: "Other", role: "user", scope: "product" },
	];
	await open("#/manage/team");
	expect(host.querySelector('a[href="#/manage/team"]')).toBeNull();
	fake.permissions = ["product_user_roles.manage"];
	await open("#/manage/team");
	expect(text()).toContain("Eden");
	expect(text()).toContain("You");
	expect(host.querySelector("tbody button")).toBeNull();
	await press("Add manager");
	await type("search", "noa@");
	expect(host.querySelector("dialog")?.textContent).not.toContain("Other");
	await act(async () => host.querySelector<HTMLInputElement>('input[value="noa"]')!.click());
	await press("Confirm");
	expect(fake.writes).toEqual([["users.roles.assign", { userId: "noa", roleId: "role-manager" }]]);
	expect(text()).toContain("Noa");
	await press("Remove");
	fake.refusals["users.roles.assign"] = "conflict";
	await press("Remove");
	expect(host.querySelector("dialog")?.textContent).toContain("Refresh and try again");
	expect(fake.users.find((user) => user.user_id === "noa")?.role).toBe("manager");
	delete fake.refusals["users.roles.assign"];
	await press("Remove");
	await settle();
	expect(fake.writes.at(-1)).toEqual(["users.roles.assign", { userId: "noa", roleId: "role-user" }]);
	expect(fake.users.find((user) => user.user_id === "noa")?.role).toBe("user");
	expect(host.querySelector("tbody button")).toBeNull();
});
