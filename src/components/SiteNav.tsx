"use client";
// Header navigation: a row of links on wide screens, a menu button with a full panel on small ones.
// The part of the site you are in is marked in both.
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { activeSection, currentMark } from "@/lib/nav";
import { GITHUB_URL } from "@/lib/site";
import { Icon, type IconName } from "./Icon";
import styles from "./SiteNav.module.css";

const MAIN: [href: string, label: string, icon: IconName][] = [["/#course", "Courses", "words"], ["/#papers", "Papers", "reading"], ["/#scholarship", "Scholarship", "star"], ["/leaders", "Top learners", "trophy"], ["/review", "Review", "review"]];
const LEVELS = ["b1", "b2", "c1", "c2"];
const MORE: [href: string, label: string, km: string, icon: IconName][] = [
  ["/#desk", "My progress", "វឌ្ឍនភាពរបស់ខ្ញុំ", "flame"],
  ["/#papers", "Practice papers", "វិញ្ញាសាគំរូ", "reading"],
  ["/#scholarship", "Scholarship tests", "តេស្តអាហារូបករណ៍", "star"],
  ["/toefl-ielts", "TOEFL & IELTS words", "ពាក្យ TOEFL និង IELTS", "words"],
  ["/leaders", "Top learners", "សិស្សឆ្នើម", "trophy"],
  ["/review", "Review my mistakes", "រំលឹកកំហុសរបស់ខ្ញុំ", "review"],
  ["/placement", "Placement test", "តេស្តវាស់កម្រិត", "compass"],
];

function Row({ path }: { path: string | null }) {
  const here = activeSection(path);
  return (
    <nav className={styles.row} aria-label="Main">
      {MAIN.map(([href, label, icon]) => (
        <Link key={href} href={href} aria-current={currentMark(path, href, label === here)}><span className={styles.rowIco}><Icon name={icon} size={17} /></span>{label}</Link>
      ))}
    </nav>
  );
}
const RowHere = () => <Row path={usePathname()} />;

function MenuLinks({ close }: { close: () => void }) {
  const path = usePathname();
  return (
    <>
      <p className={styles.label}>Courses</p>
      <div className={styles.levels}>
        {LEVELS.map((l) => <Link key={l} href={`/${l}`} className={`lv-${l}`} aria-current={currentMark(path, `/${l}`)} onClick={close}>{l.toUpperCase()}</Link>)}
      </div>
      <p className={styles.label}>Practise and progress</p>
      {MORE.map(([href, label, km, icon]) => (
        <Link key={href} href={href} className={styles.item} aria-current={currentMark(path, href)} onClick={close}>
          <span className={styles.ico}><Icon name={icon} size={19} /></span>
          <span>{label}<small lang="km">{km}</small></span>
        </Link>
      ))}
    </>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const close = () => setOpen(false);

  return (
    <>
      {/* The address of an unknown page is only known when it is opened: until then the row shows without a mark. */}
      <Suspense fallback={<Row path={null} />}><RowHere /></Suspense>
      <button ref={button} type="button" className={styles.btn} aria-expanded={open} aria-controls="site-menu" aria-label={open ? "Close the menu" : "Open the menu"} onClick={() => setOpen((o) => !o)}>
        <span className={`${styles.lines} ${open ? styles.x : ""}`} aria-hidden="true"><i /><i /><i /></span>
      </button>
      {open && (
        <>
          <div className={styles.backdrop} data-testid="menu-backdrop" onClick={close} />
          <nav id="site-menu" className={styles.menu} aria-label="Menu">
            <MenuLinks close={close} />
            <a className={styles.git} href={GITHUB_URL} onClick={close}>GitHub: free and open source</a>
          </nav>
        </>
      )}
    </>
  );
}
