// What a screen reads from ClassKit. `load` must be stable: a new one drops what the old one read.
import { useCallback, useEffect, useRef, useState } from "react";
import { failureKey } from "./failure";

export function useLoad<T>(load: () => Promise<T>) {
	const [state, setState] = useState<{ load: () => Promise<T>; data?: T; failure?: string } | null>(null);
	// Only the latest read may answer.
	const latest = useRef(0);
	const refresh = useCallback(() => {
		const ticket = ++latest.current;
		return load().then(
			(data) => {
				if (ticket === latest.current) setState({ load, data });
			},
			(error: unknown) => {
				if (ticket === latest.current) setState({ load, failure: failureKey(error, "errors.load") });
			},
		);
	}, [load]);
	useEffect(() => {
		void refresh();
		const reads = latest;
		return () => {
			reads.current++;
		};
	}, [refresh]);
	const retry = useCallback(() => {
		setState(null);
		void refresh();
	}, [refresh]);
	const current = state?.load === load ? state : null;
	return { data: current?.data, failure: current?.failure, refresh, retry };
}
