// What the console reads from a ClassKit class.
import type { ClassKitClient, DateRange } from "@class-kit/react";
import { addDays, fromIsrael, israelToday, weekdayOf } from "@/lib/israel-time";

export type Lesson = Awaited<ReturnType<ClassKitClient["management"]["classes"]["list"]>>["classes"][number];

export type ClassState = "published" | "draft" | "cancelled" | "started" | "ended";

export function stateOf(lesson: Lesson): ClassState {
	if (lesson.lifecycle_status === "cancelled") return "cancelled";
	if (lesson.lifecycle_status === "completed" || lesson.temporal_status === "ended") return "ended";
	if (lesson.lifecycle_status === "in_progress" || lesson.temporal_status === "started") return "started";
	return lesson.status === "draft" ? "draft" : "published";
}

/** A class that has started, ended or been cancelled is read-only. */
export function isOpen(lesson: Lesson) {
	const state = stateOf(lesson);
	return state === "draft" || state === "published";
}

// ClassKit lists only the current month unless it is given a range, so each list names its own.
const FIRST_INSTANT = "1970-01-01T00:00:00.000Z";
const LAST_INSTANT = "9999-12-31T00:00:00.000Z";
const todayStart = () => fromIsrael(israelToday(), "00:00");

export const upcomingRange = (): DateRange => ({ start: todayStart(), end: LAST_INSTANT });
export const pastRange = (): DateRange => ({ start: FIRST_INSTANT, end: todayStart() });
export const everyClass: DateRange = { start: FIRST_INSTANT, end: LAST_INSTANT };

/** The Sunday the date's week starts on. */
export const weekStart = (date: string) => addDays(date, -weekdayOf(date));
