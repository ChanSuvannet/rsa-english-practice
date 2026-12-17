"use client";
// One button for both sign up and log in: Telegram tells us who the learner is; a new Telegram
// account gets a new learner account, a known one logs back in.
import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe, syncAccount, type Me } from "@/lib/account";
import { finishLogin, takeTelegramRedirect, telegramLogin, type TelegramLoginData } from "@/lib/telegram-login";
import styles from "@/components/account.module.css";

const BOT_ID = Number(process.env.NEXT_PUBLIC_TELEGRAM_BOT_ID ?? 0);
const BOT_NAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "";

/** Where to go after login: a same-site path from ?next=, otherwise the account page. */
function nextPath(created: boolean): string {
  const next = new URLSearchParams(location.search).get("next");
  const safe = next && next.startsWith("/") && !next.startsWith("//") && next !== "/login" ? next : "/account";
  return created && safe === "/account" ? "/account?welcome=1" : safe;
}

function TelegramMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M21.9 4.3 18.6 19.9c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.2-8.3c.4-.4-.1-.6-.6-.2L6 13.4l-4.9-1.5c-1.1-.3-1.1-1.1.2-1.6L20.5 3c.9-.3 1.7.2 1.4 1.3z" />
    </svg>
  );
}

export function LoginPanel() {
  const [me, setMe] = useState<Me | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "ok"; text: string } | null>(null);

  const complete = async (data: TelegramLoginData) => {
    setBusy(true);
    setMessage({ kind: "ok", text: "Checking with Telegram…" });
    const result = await finishLogin(data);
    if (!result.ok) { setBusy(false); setMessage({ kind: "error", text: result.error }); return; }
    setMessage({ kind: "ok", text: result.created ? "Account created. Bringing your progress…" : "Logged in. Bringing your progress…" });
    await syncAccount(await fetchMe());
    window.dispatchEvent(new Event("rsa-account"));
    location.href = nextPath(result.created); // full load: the page reads the synced progress
  };

  useEffect(() => {
    // A phone login comes back here with #tgAuthResult; finish it after the first render.
    const redirected = takeTelegramRedirect();
    if (redirected) Promise.resolve().then(() => complete(redirected));
    else fetchMe().then((r) => setMe(r.user));
  }, []);

  const start = async () => {
    setMessage(null);
    setBusy(true);
    try {
      const data = await telegramLogin(BOT_ID);
      if (data) await complete(data);
      else setBusy(false); // popup closed
    } catch {
      setBusy(false);
      setMessage({ kind: "error", text: "Telegram could not be reached. Please check your internet and try again." });
    }
  };

  if (!BOT_ID) return <p className="muted">Telegram login is being set up. Your progress is still saved in this browser.</p>;

  if (me) {
    return (
      <div className="card">
        <p>You are logged in as <b>{me.name}</b>.</p>
        <div className={styles.row}><Link className="btn primary" href="/account">My account</Link><Link className="btn" href="/">Continue learning</Link></div>
      </div>
    );
  }

  return (
    <>
      <button className={styles.tg} onClick={start} disabled={busy}>
        <TelegramMark /> {busy ? "Waiting for Telegram…" : "Continue with Telegram"}
      </button>
      {message && <p className={message.kind === "error" ? styles.error : styles.ok} role={message.kind === "error" ? "alert" : "status"}>{message.text}</p>}
      <ul className={styles.points}>
        <li>New here? The same button creates your free account – no password, no email.</li>
        <li>Your lessons, scores, streak and mistakes are saved to your account, so you can switch phone or computer and continue.</li>
        <li>We only receive your Telegram name, username and photo. {BOT_NAME && <>The login is confirmed by our bot <b>@{BOT_NAME}</b>.</>}</li>
      </ul>
    </>
  );
}
