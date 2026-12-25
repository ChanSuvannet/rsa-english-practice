import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Literata, Public_Sans, Noto_Sans_Khmer } from "next/font/google";
import { GITHUB_URL } from "@/lib/site";
import { ThemeToggle } from "@/components/ThemeToggle";
import { themeBootScript } from "@/lib/theme";
import { outlineBootScript } from "@/lib/outlinePanel";
import { StreakPill } from "@/components/StreakPill";
import { AccountButton } from "@/components/AccountButton";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";
import styles from "./layout.module.css";

// Literata is the reading font: all weights are in one file. Passages need 400 – when only bold weights are
// loaded, the browser shows every passage in semi-bold, which tires the eyes.
const literata = Literata({ subsets: ["latin"], variable: "--font-literata" });
const publicSans = Public_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-public-sans" });
const khmer = Noto_Sans_Khmer({ subsets: ["khmer"], weight: ["400", "600"], variable: "--font-khmer" });

export const metadata: Metadata = {
  title: { default: "RSA English Practice", template: "%s – RSA English Practice" },
  description:
    "Free English course (B1 to C2) and practice papers for the Royal School of Administration (RSA) entrance exam, with Khmer explanations.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover",
  // The phone's browser bar has the colour of the header (--sheet); the theme button keeps it right after a choice.
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#FDFAF2" }, { media: "(prefers-color-scheme: dark)", color: "#1A202A" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${literata.variable} ${publicSans.variable} ${khmer.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${themeBootScript};${outlineBootScript}` }} />
      </head>
      <body>
        <header className={styles.top}>
          <div className={`wrap ${styles.topIn}`}>
            <Link className={styles.brand} href="/">
              <span className={styles.mark} aria-hidden="true">Aa</span>
              <span>RSA <b>English</b></span>
            </Link>
            <SiteNav />
            <span className={styles.pill}><StreakPill /></span>
            <AccountButton />
            <ThemeToggle />
          </div>
        </header>
        {children}
        <footer className={styles.foot}>
          <div className={`wrap ${styles.footIn}`}>
            <span className={styles.footBrand}><span className={styles.mark} aria-hidden="true">Aa</span> Free and open source, made for RSA candidates in Cambodia.</span>
            <span className={styles.sp} />
            <span>Log in to keep your progress on every device.</span>
            <a href={GITHUB_URL}>GitHub</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
