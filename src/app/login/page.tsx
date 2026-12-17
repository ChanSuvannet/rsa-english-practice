import type { Metadata } from "next";
import { LoginPanel } from "./_components/LoginPanel";
import styles from "@/components/account.module.css";

export const metadata: Metadata = { title: "Log in or sign up", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="wrap">
      <div className={styles.panel}>
        <h1>Log in or sign up</h1>
        <p className="muted">Keep your learning on every device with a free account.</p>
        <p className={styles.km}>ចូល ឬចុះឈ្មោះ ដើម្បីរក្សាទុកការសិក្សារបស់អ្នកគ្រប់ឧបករណ៍។</p>
        <LoginPanel />
      </div>
    </main>
  );
}
