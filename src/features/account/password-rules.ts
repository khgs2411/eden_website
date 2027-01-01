export const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72;

export type PasswordProblem = "tooShort" | "tooLong" | "mismatch";

/** ClassKit counts characters for the minimum, and UTF-8 bytes for the maximum. */
export function findPasswordProblem(password: string, repeated: string): PasswordProblem | null {
	if (Array.from(password).length < PASSWORD_MIN_LENGTH) return "tooShort";
	if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) return "tooLong";
	return password === repeated ? null : "mismatch";
}
