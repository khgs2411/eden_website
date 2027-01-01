import { createContext, useContext } from "react";

export const PendingCountRefresh = createContext<() => Promise<unknown>>(async () => undefined);
export const usePendingCountRefresh = () => useContext(PendingCountRefresh);
