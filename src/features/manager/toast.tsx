// One short confirmation at the bottom of the console, after something was done.
import { useEffect, useState, type ReactNode } from "react";
import { ToastContext } from "./use-toast";

// How long the approved mockup leaves it up.
const TOAST_MS = 2600;

export function ToastProvider({ children }: { children: ReactNode }) {
	const [message, setMessage] = useState<string | null>(null);
	useEffect(() => {
		if (!message) return;
		const timer = window.setTimeout(() => setMessage(null), TOAST_MS);
		return () => window.clearTimeout(timer);
	}, [message]);
	return (
		<ToastContext.Provider value={setMessage}>
			{children}
			<div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
				{message && <p className="rounded bg-foreground px-5 py-2.5 font-bold text-background">{message}</p>}
			</div>
		</ToastContext.Provider>
	);
}
