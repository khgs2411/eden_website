// A stock correction can add entries beyond the original card's total.
export function getCardTotal(total: number, remaining: number) {
	return Math.max(total, remaining);
}
