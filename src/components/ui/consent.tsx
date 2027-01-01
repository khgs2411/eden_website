import { TextLink } from "@/components/ui/page-link";
type ConsentProps = {
	checked: boolean;
	onChange: (checked: boolean) => void;
	before: string;
	linkHref: string;
	linkText: string;
	after?: string;
};

/** A checkbox agreeing to a document, with the link to read it. The link opens beside the page, so a half-filled form stays. */
export function Consent({ checked, onChange, before, linkHref, linkText, after }: ConsentProps) {
	return (
		<label className="flex items-start gap-3 text-sm leading-6">
			<input type="checkbox" className="mt-0.5 size-[18px] shrink-0 accent-[var(--accent-foreground)]" checked={checked} onChange={(event) => onChange(event.target.checked)} />
			<span>
				{before}{" "}
				<TextLink href={linkHref} target="_blank" rel="noopener">
					{linkText}
				</TextLink>
				{after}
			</span>
		</label>
	);
}
