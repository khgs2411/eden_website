import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { copyFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { prepareStaging } from "../scripts/prepare-staging";

function redirectFrom(page: string, pathname: string) {
	let target = "";
	const window = { location: { pathname, replace: (url: string) => (target = url) } };
	new Function("window", /<script>([\s\S]*?)<\/script>/.exec(page)![1]!)(window);
	return target;
}

describe("staging preview build", () => {
	let dist = "";
	beforeAll(async () => {
		dist = await mkdtemp(join(tmpdir(), "eden-staging-"));
		await copyFile("index.html", join(dist, "index.html"));
		await copyFile("public/404.html", join(dist, "404.html"));
		await writeFile(join(dist, "CNAME"), "live.example\n");
		await prepareStaging(dist);
	});
	afterAll(() => rm(dist, { recursive: true, force: true }));

	test("every page is kept out of search engines", async () => {
		for (const name of ["index.html", "404.html"]) {
			expect(await readFile(join(dist, name), "utf8")).toMatch(/<meta name="robots" content="noindex/);
		}
	});

	test("unknown paths stay under the preview, while the live site returns to its root", async () => {
		const preview = await readFile(join(dist, "404.html"), "utf8");
		expect(redirectFrom(preview, "/eden_website_staging/nothing")).toBe("/eden_website_staging/");
		expect(redirectFrom(preview, "/eden_website_staging/manage")).toBe("/eden_website_staging/#manage");
		const live = await readFile("public/404.html", "utf8");
		expect(redirectFrom(live, "/nothing")).toBe("/");
		expect(redirectFrom(live, "/manage")).toBe("/#manage");
	});

	test("the live custom domain is not published", async () => {
		expect(await Bun.file(join(dist, "CNAME")).exists()).toBe(false);
	});
});
