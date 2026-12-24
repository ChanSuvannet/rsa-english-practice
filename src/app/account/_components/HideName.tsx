"use client";
// The learner's choice to be listed in the Top 10. Saved like progress, so it follows the account.
import { useState } from "react";
import { LEADERBOARD_KEY } from "@/lib/leaders";
import { localStore, type ProgressStore } from "@/lib/progress/store";
import styles from "@/components/account.module.css";

export function HideName({ store: injected }: { store?: ProgressStore }) {
  const [store] = useState(() => injected ?? localStore());
  const [show, setShow] = useState(() => store.get<{ hide?: boolean }>(LEADERBOARD_KEY)?.hide !== true);
  return (
    <label className={styles.check}>
      <input type="checkbox" checked={show} onChange={(e) => { setShow(e.target.checked); store.set(LEADERBOARD_KEY, { hide: !e.target.checked }); }} />
      Show my name in the Top 10 lists and let others open my profile
    </label>
  );
}
