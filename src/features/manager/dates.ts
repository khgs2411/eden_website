// How the console writes an Israel date in the site's language.
const format = (date: string, language: string, options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat(language, { ...options, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

export const dayMonth = (date: string, language: string) => format(date, language, { day: "numeric", month: "numeric" });
export const fullDate = (date: string, language: string) => format(date, language, { day: "numeric", month: "numeric", year: "numeric" });
export const weekday = (date: string, language: string, width: "short" | "long" = "short") => format(date, language, { weekday: width });
