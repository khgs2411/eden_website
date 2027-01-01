// One write at a time from a button, with its failure shown beside it.
import { useRef, useState } from "react";
import { failureKey } from "./failure";

export function useAction() {
	const [busy, setBusy] = useState(false);
	const [failure, setFailure] = useState<string | null>(null);
	const running = useRef(false);
	async function run(action: () => Promise<unknown>) {
		if (running.current) return;
		running.current = true;
		setBusy(true);
		setFailure(null);
		try {
			await action();
		} catch (error) {
			setFailure(failureKey(error, "errors.save"));
		} finally {
			running.current = false;
			setBusy(false);
		}
	}
	return { busy, failure, run };
}
