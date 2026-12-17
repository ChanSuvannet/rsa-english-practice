"use client";
// Header: "Log in" or the logged-in learner. Also keeps this browser in step with the account:
// finishes a phone login (#tgAuthResult), and brings the account's progress here after login.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchMe, savedAccount, syncAccount, type AccountMarker } from "@/lib/account";
import { finishLogin, takeTelegramRedirect } from "@/lib/telegram-login";
import styles from "./account.module.css";

export function Avatar({ name, photoUrl }: { name: string; photoUrl: string | null }) {
  // eslint-disable-next-line @next/next/no-img-element -- small remote avatar from Telegram's CDN
  return photoUrl ? <img className={styles.avatar} src={photoUrl} alt="" referrerPolicy="no-referrer" /> : <span className={styles.avatar} aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>;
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
      // A phone login comes back to the page that opened it; the login page finishes its own.
      const redirected = location.pathname === "/login" ? null : takeTelegramRedirect();
      if (redirected) await finishLogin(redirected);
      const me = await fetchMe();
      if (!live) return;
      setState({ enabled: me.enabled, user: me.user ? { id: me.user.id, name: me.user.name, photoUrl: me.user.photoUrl } : null });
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
        <Avatar name={state.user.name} photoUrl={state.user.photoUrl} />
        <span className={styles.whoName}>{state.user.name}</span>
      </Link>
    );
  }
  // The address is read when clicked (browser only), so the header stays prerendered on every page.
  return <Link className={styles.login} href="/login" onClick={(e) => { e.preventDefault(); if (location.pathname !== "/login") router.push(`/login?next=${encodeURIComponent(location.pathname)}`); }}>Log in</Link>;
}
