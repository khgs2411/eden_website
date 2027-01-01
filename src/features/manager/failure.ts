// ClassKit's messages are never shown. A failure's code picks the console's own words.
import type { ApiErrorCode } from "@class-kit/react";

const COPY: Partial<Record<ApiErrorCode, string>> = {
	forbidden: "errors.forbidden",
	unauthorized: "errors.forbidden",
	not_found: "errors.gone",
	rate_limited: "errors.busy",
};

/** The copy key for a failed call; `fallback` names what was being done. */
export function failureKey(error: unknown, fallback: string) {
	const code = (error as { code?: ApiErrorCode } | null)?.code;
	return (code && COPY[code]) || fallback;
}
