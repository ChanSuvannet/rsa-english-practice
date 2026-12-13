import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Literata, Public_Sans, Noto_Sans_Khmer, Bricolage_Grotesque } from "next/font/google";
import { GITHUB_URL } from "@/lib/site";
import { ThemeToggle, themeBootScript } from "@/components/ThemeToggle";
import { StreakPill } from "@/components/StreakPill";
import "./globals.css";
import styles from "./layout.module.css";

const literata = Literata({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-literata" });
const publicSans = Public_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-public-sans" });
const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display" });
const khmer = Noto_Sans_Khmer({ subsets: ["khmer"], weight: ["400", "600"], variable: "--font-khmer" });

export const metadata: Metadata = {
  title: { default: "RSA English Practice", template: "%s – RSA English Practice" },
  description:
    "Free English course (B1 to C2) and practice papers for the Royal School of Administration (RSA) entrance exam, with Khmer explanations.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${literata.variable} ${publicSans.variable} ${display.variable} ${khmer.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <header className={styles.top}>
          <div className={`wrap ${styles.topIn}`}>
            <Link className={styles.brand} href="/">
              <span className={styles.mark} aria-hidden="true">Aa</span>
              <span>RSA <b>English</b></span>
            </Link>
            <nav className={styles.nav}>
              <Link href="/#course">Courses</Link>
              <Link href="/#papers">Papers</Link>
              <a className={styles.hideS} href={GITHUB_URL}>GitHub</a>
            </nav>
            <StreakPill />
            <ThemeToggle />
          </div>
        </header>
        {children}
        <footer className={styles.foot}>
          <div className={`wrap ${styles.footIn}`}>
            <span className={styles.footBrand}><span className={styles.mark} aria-hidden="true">Aa</span> Free and open source, made for RSA candidates in Cambodia.</span>
            <span className={styles.sp} />
            <span>Your progress is saved on this device and browser only.</span>
            <a href={GITHUB_URL}>GitHub</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
