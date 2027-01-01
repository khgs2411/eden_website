// ClassKit's messages are never shown. A failure's code picks the console's own words.
import type { ApiErrorCode } from "@class-kit/react";

const COPY: Partial<Record<ApiErrorCode, string>> = {
	forbidden: "errors.forbidden",
	unauthorized: "errors.forbidden",
	not_found: "errors.gone",
	rate_limited: "errors.busy",
	conflict: "errors.conflict",
};

/** Something the console itself refuses, said in its own words. */
export class Problem extends Error {
	readonly key: string;
	constructor(key: string) {
		super(key);
		this.key = key;
	}
}

/** The copy key for a failed call; `fallback` names what was being done. */
export function failureKey(error: unknown, fallback: string) {
	if (error instanceof Problem) return error.key;
	const code = (error as { code?: ApiErrorCode } | null)?.code;
	return (code && COPY[code]) || fallback;
}
