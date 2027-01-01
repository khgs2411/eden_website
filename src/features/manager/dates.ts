// How the console writes an Israel date in the site's language.
import { addDays } from "@/lib/israel-time";

const A_SUNDAY = "2023-01-01";
const format = (date: string, language: string, options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat(language, { ...options, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

export const dayMonth = (date: string, language: string) => format(date, language, { day: "numeric", month: "numeric" });
export const fullDate = (date: string, language: string) => format(date, language, { day: "numeric", month: "numeric", year: "numeric" });
export const weekday = (date: string, language: string, width: "short" | "long" = "short") => format(date, language, { weekday: width });
/** A weekday by ClassKit's number, Sunday being 0. */
export const dayName = (day: number, language: string, width: "short" | "long" = "short") => weekday(addDays(A_SUNDAY, day), language, width);
