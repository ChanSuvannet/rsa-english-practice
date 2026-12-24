"use client";
// Header: "Log in" or the logged-in learner. Also keeps this browser in step with the account:
// brings the account's progress here after login.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchMe, savedAccount, syncAccount, type AccountMarker } from "@/lib/account";
import { initial } from "@/lib/name";
import styles from "./account.module.css";

export function Avatar({ name }: { name: string }) {
  return <span className={styles.avatar} aria-hidden="true">{initial(name)}</span>;
}

export function AccountButton() {
  const router = useRouter();
  const [state, setState] = useState<{ enabled: boolean; user: AccountMarker | null } | null>(null);

  useEffect(() => {
    let live = true;
    const saved = savedAccount();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage only exists after mount
    if (saved) setState({ enabled: true, user: saved });
    const refresh = async () => {
      const me = await fetchMe();
      if (!live) return;
      setState({ enabled: me.enabled, user: me.user ? { id: me.user.id, name: me.user.name } : null });
      if ((await syncAccount(me)) && location.pathname !== "/login") location.reload();
    };
    refresh();
    window.addEventListener("rsa-account", refresh);
    return () => { live = false; window.removeEventListener("rsa-account", refresh); };
  }, []);

  if (!state || (!state.enabled && !state.user)) return null;
  if (state.user) {
    return (
      <Link className={styles.who} href="/account" title="My account">
        <Avatar name={state.user.name} />
        <span className={styles.whoName}>{state.user.name}</span>
      </Link>
    );
  }
  // The address is read when clicked (browser only), so the header stays prerendered on every page.
  const go = (mode: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname !== "/login") router.push(`/login?${mode}next=${encodeURIComponent(location.pathname)}`);
  };
  return (
    <span className={styles.authBtns}>
      <Link className={styles.loginGhost} href="/login" onClick={go("")}>Log in</Link>
      <Link className={styles.login} href="/login?mode=signup" onClick={go("mode=signup&")}>Sign up</Link>
    </span>
  );
}
