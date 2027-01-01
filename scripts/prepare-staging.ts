// Turns a finished build into the staging preview served from khgs2411.github.io/eden_website_staging/.
// The live build never runs this.
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const STAGING_PATH = "/eden_website_staging/";
const NOINDEX = '<meta name="robots" content="noindex" />';
// The fallback in public/404.html, which sends visitors to the root of the domain.
const LIVE_ROOT = 'path.replace(manage, "/") : "/";';

export async function prepareStaging(dist: string) {
	const pages = (await readdir(dist, { recursive: true })).filter((name) => name.endsWith(".html"));
	for (const name of pages) {
		const file = join(dist, name);
		let html = await readFile(file, "utf8");
		if (!html.includes('name="robots" content="noindex')) html = html.replace("</head>", `${NOINDEX}</head>`);
		if (name === "404.html") {
			if (!html.includes(LIVE_ROOT)) throw new Error("404.html no longer has the root fallback this script rewrites");
			html = html.replace(LIVE_ROOT, `path.replace(manage, "/") : "${STAGING_PATH}";`);
		}
		await writeFile(file, html);
	}
	// The live custom domain must not move to the preview. .nojekyll makes Pages serve the files as built.
	await rm(join(dist, "CNAME"), { force: true });
	await writeFile(join(dist, ".nojekyll"), "");
}

if (import.meta.main) await prepareStaging("dist");
