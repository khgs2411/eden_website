type CustomerName = { displayName?: string | null; contactEmail?: string | null };
type AccountName = { displayName?: string | null; email?: string | null };

export function getCustomerName(customer?: CustomerName | null, account?: AccountName | null) {
	return customer?.displayName?.trim() || account?.displayName?.trim() || customer?.contactEmail || account?.email || "";
}
