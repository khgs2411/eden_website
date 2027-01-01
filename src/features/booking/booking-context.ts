import { createContext, useContext } from "react";
import type { ClassSummary, CustomerRegistration, ProductProfileMembershipGrant } from "@class-kit/react";
import { ticketLinkOf, TICKET_LINK } from "./class-fields";

export type CardState = { kind: "loading" } | { kind: "failed" } | { kind: "loaded"; grant: ProductProfileMembershipGrant | null; classIds: string[]; classNames: string[] };

export type BookingData = {
	card: CardState;
	kind: "loading" | "failed" | "loaded";
	classes: ClassSummary[];
	registrations: CustomerRegistration[];
	signedIn: boolean;
	message: string;
	dismissMessage: () => void;
	reload: () => void;
	register: (lesson: ClassSummary) => Promise<string>;
	cancel: (registration: CustomerRegistration) => Promise<string>;
};

export const BookingContext = createContext<BookingData | null>(null);
export const useBooking = () => useContext(BookingContext);

export function latestRegistration(registrations: CustomerRegistration[], classId: string) {
	return registrations.filter((row) => row.classId === classId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

export function placesLeft(lesson: ClassSummary) {
	return Math.max(0, lesson.capacity - (lesson.registeredUsersCount ?? 0));
}

export function classState(lesson: ClassSummary, registration?: CustomerRegistration) {
	if (ticketLinkOf(lesson.customData?.[TICKET_LINK])) return "external";
	if (registration?.status === "approved") return "approved";
	if (registration?.status === "pending") return "pending";
	if (registration?.status === "rejected") return "declined";
	if (!placesLeft(lesson)) return "full";
	if (!lesson.registrationOpen || !lesson.canRegister) return "closed";
	return "open";
}
