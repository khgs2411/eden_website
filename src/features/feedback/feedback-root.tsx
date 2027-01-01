import { useProductContext } from "@class-kit/react";
import { FeedbackManager } from "./feedback-manager";

export type FeedbackRootProps = { theme: string; menuOpen: boolean };

export function FeedbackLayer({ theme, menuOpen }: FeedbackRootProps) {
	const { client, session, capabilities, loading } = useProductContext();
	const isManager = !!client && !!session && !loading && capabilities.permissions.includes("product_change_requests.manage");
	return isManager && <FeedbackManager key={session.user.id} client={client} userId={session.user.id} theme={theme} menuOpen={menuOpen} />;
}
