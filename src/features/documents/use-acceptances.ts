import { useProductContext, type ClassKitClient } from "@class-kit/react";
import { useCallback, useEffect, useState } from "react";
import { recordSignUpTerms } from "./pending-terms";

type Response = Awaited<ReturnType<ClassKitClient["productDocuments"]["listMyAcceptances"]>>;
export type Acceptance = Extract<Response, { error: null }>["data"]["acceptances"][number];

type AcceptancesState = { kind: "loading" } | { kind: "failed" } | { kind: "loaded"; acceptances: Acceptance[] };

/** ClassKit's acceptance record of the signed-in person, newest first. */
export function useAcceptances() {
	const { client } = useProductContext();
	const [attempt, setAttempt] = useState(0);
	const [state, setState] = useState<AcceptancesState>({ kind: "loading" });

	useEffect(() => {
		let current = true;
		async function load(): Promise<AcceptancesState> {
			await recordSignUpTerms(client!);
			const response = await client!.productDocuments.listMyAcceptances();
			return response.error ? { kind: "failed" } : { kind: "loaded", acceptances: response.data.acceptances };
		}
		load()
			.catch((): AcceptancesState => ({ kind: "failed" }))
			.then((next) => current && setState(next));
		return () => {
			current = false;
		};
	}, [client, attempt]);

	const reload = useCallback(() => setAttempt((count) => count + 1), []);

	return { state, reload };
}
