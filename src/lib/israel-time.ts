// The studio's clock. Class times are Israel times on every device, across daylight-saving changes.
// A date is "YYYY-MM-DD" and a time "HH:MM", both as read in Israel.
export const ISRAEL_ZONE = "Asia/Jerusalem";

const clock = new Intl.DateTimeFormat("en-CA", {
	timeZone: ISRAEL_ZONE,
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23",
});

export function toIsrael(instant: string | number | Date) {
	const parts = Object.fromEntries(clock.formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
	return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

/** How far Israel's clock is ahead of UTC at this instant. */
function offsetAt(instant: number) {
	const { date, time } = toIsrael(instant);
	return Date.parse(`${date}T${time}:00Z`) - instant;
}

/** The instant at which Israel's clock shows this date and time. */
export function fromIsrael(date: string, time: string) {
	const wall = Date.parse(`${date}T${time}:00Z`);
	// The offset is read twice: the first guess may fall on the other side of a clock change.
	return new Date(wall - offsetAt(wall - offsetAt(wall))).toISOString();
}

export function israelToday() {
	return toIsrael(Date.now()).date;
}

export function addDays(date: string, days: number) {
	const next = new Date(`${date}T12:00:00Z`);
	next.setUTCDate(next.getUTCDate() + days);
	return next.toISOString().slice(0, 10);
}

/** 0 is Sunday, as in ClassKit. */
export function weekdayOf(date: string) {
	return new Date(`${date}T12:00:00Z`).getUTCDay();
}

function toMinutes(time: string) {
	const [hours, minutes] = time.split(":").map(Number);
	return hours * 60 + minutes;
}

export function minutesBetween(start: string, end: string) {
	return toMinutes(end) - toMinutes(start);
}

/** Stays within the day: a time past either midnight wraps. */
export function addMinutes(time: string, minutes: number) {
	const total = (((toMinutes(time) + minutes) % 1440) + 1440) % 1440;
	return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
