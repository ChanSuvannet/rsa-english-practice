import type { Metadata } from "next";
import { AccountPanel } from "./_components/AccountPanel";
import styles from "@/components/account.module.css";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function AccountPage() {
  return (
    <main className="wrap">
      <div className={styles.panel}>
        <h1>My account</h1>
        <AccountPanel />
      </div>
    </main>
  );
}
