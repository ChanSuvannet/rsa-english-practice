"use client";
// Links to the sections of the course page. The section being read is marked while the page scrolls.
import { useEffect, useRef, useState } from "react";
import styles from "./dashboard.module.css";

const LINE = 160; // a section counts as "being read" when its top is above this line (header + this bar)

export function SectionLinks({ sections }: { sections: [id: string, label: string][] }) {
  const [now, setNow] = useState(sections[0][0]);
  const bar = useRef<HTMLElement>(null);
  const ids = sections.map(([id]) => id).join(" ");

  useEffect(() => {
    const list = ids.split(" ");
    const mark = () => {
      const passed = list.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= LINE);
      // The last section can be too short to reach the line: at the end of the page it is the one being read.
      const end = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setNow(end ? list[list.length - 1] : passed[passed.length - 1] ?? list[0]);
    };
    mark();
    window.addEventListener("scroll", mark, { passive: true });
    return () => window.removeEventListener("scroll", mark);
  }, [ids]);
  useEffect(() => {
    const on = bar.current?.querySelector<HTMLElement>("[aria-current]");
    if (bar.current && on) bar.current.scrollLeft = on.offsetLeft - (bar.current.clientWidth - on.clientWidth) / 2;
  }, [now]);

  return (
    <nav ref={bar} className={styles.sections} aria-label="On this page">
      {sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={id === now ? "location" : undefined}>{label}</a>)}
    </nav>
  );
}
