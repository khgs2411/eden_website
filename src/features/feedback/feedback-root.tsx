import { useProductContext } from "@class-kit/react";
import { useEffect, type ReactNode } from "react";
import { FeedbackManager } from "./feedback-manager";
import { ManagerMenu } from "./manager-menu";

export type FeedbackRootProps = {
	theme: string;
	menuOpen: boolean;
	requestsOpen: boolean;
	onOpenRequests: () => void;
	onCloseRequests: () => void;
	onManagerActions: (actions: ReactNode) => void;
};

export function FeedbackLayer({ theme, menuOpen, requestsOpen, onOpenRequests, onCloseRequests, onManagerActions }: FeedbackRootProps) {
	const { client, session, capabilities, loading, signOut, error } = useProductContext();
	const isManager = !!client && !!session && !loading && capabilities.permissions.includes("product_change_requests.manage");
	useEffect(() => {
		onManagerActions(isManager ? <ManagerMenu onRequests={onOpenRequests} onSignOut={signOut} authError={!!error} /> : null);
		return () => onManagerActions(null);
	}, [isManager, onManagerActions, onOpenRequests, signOut, error]);
	return (
		<>
			{isManager && (
				<FeedbackManager
					key={session.user.id}
					client={client}
					userId={session.user.id}
					theme={theme}
					menuOpen={menuOpen}
					requestsOpen={requestsOpen}
					onCloseRequests={onCloseRequests}
				/>
			)}
		</>
	);
}
