/** The markdown our documents use: headings, lists, quoted notices and paragraphs. */
export function MarkdownContent({ markdown }: { markdown: string }) {
	return (
		<div className="grid gap-3 text-sm leading-6 text-muted-foreground [overflow-wrap:anywhere]">
			{markdown.split(/\n{2,}/).map((block, index) => (
				<Block key={index} text={block.trim()} />
			))}
		</div>
	);
}

function Block({ text }: { text: string }) {
	if (!text) return null;
	const heading = /^(#{1,3}) (.*)$/.exec(text);
	if (heading) return <h2 className="mt-3 font-display text-2xl font-bold uppercase text-foreground">{heading[2]}</h2>;
	const lines = text.split("\n");
	if (lines.every((line) => line.startsWith("> "))) {
		return <p className="rounded-lg border border-dashed border-border px-3 py-3 font-semibold text-foreground">{lines.map((line) => line.slice(2)).join(" ")}</p>;
	}
	if (lines.every((line) => line.startsWith("- "))) {
		return (
			<ul className="grid list-disc gap-1 ps-5">
				{lines.map((line, index) => (
					<li key={index}>{line.slice(2)}</li>
				))}
			</ul>
		);
	}
	return <p className="whitespace-pre-line">{text}</p>;
}
