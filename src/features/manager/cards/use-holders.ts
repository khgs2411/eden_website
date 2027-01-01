import { useProductContext, type Customer, type MembershipGrant } from "@class-kit/react";
import { useCallback } from "react";
import { useLoad } from "../use-load";

export function useHolders() {
	const { client } = useProductContext();
	const api = client!.management;
	const load = useCallback(async () => {
		const holders: { customer: Customer; card: MembershipGrant }[] = [];
		let cursor: string | undefined;
		do {
			const page = await api.customers.list({ limit: 100, cursor });
			for (let i = 0; i < page.customers.length; i += 5) {
				const batch = await Promise.all(page.customers.slice(i, i + 5).map(async (customer) => {
					const { membership_grants } = await api.memberships.listCustomerGrants(customer.customerId);
					const card = membership_grants.find((grant) => grant.status === "active");
					return card ? { customer, card } : null;
				}));
				for (const row of batch) if (row) holders.push(row);
			}
			cursor = page.nextCursor ?? undefined;
		} while (cursor);
		return holders;
	}, [api]);
	return useLoad(load);
}

