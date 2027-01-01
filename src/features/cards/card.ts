import type { MembershipGrant, MembershipType } from "@class-kit/react";

export function usable(card: Pick<MembershipGrant, "status" | "valid_from" | "valid_until" | "remaining_stock">, now = Date.now()) {
	return card.status === "active" && Date.parse(card.valid_from) <= now &&
		(card.valid_until === null || Date.parse(card.valid_until) >= now) &&
		(card.remaining_stock === null || card.remaining_stock > 0);
}

export function covers(type: Pick<MembershipType, "template_id">, templateId: string | null) {
	return type.template_id === null || type.template_id === templateId;
}
