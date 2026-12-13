"use client";
import { useEffect, useState } from "react";
import { localStore, type ProgressStore } from "./store";

/** The progress store, available after the page has loaded in the browser (null during server render). */
export function useStore(injected?: ProgressStore): ProgressStore | null {
  const [store, setStore] = useState<ProgressStore | null>(injected ?? null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage only exists after mount
    if (!injected) setStore(localStore());
  }, [injected]);
  return store;
}
