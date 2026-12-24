// Small line icons drawn inline (no icon font, no extra download). Decorative: always aria-hidden.
const p = (d: string) => <path d={d} />;
export const ICONS = {
  words: <>{p("M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z")}{p("M6 21h13")}{p("M8 7h7M8 11h5")}</>,
  grammar: <>{p("M14.5 4.5l5 5L9 20H4v-5z")}{p("M12.5 6.5l5 5")}</>,
  reading: <>{p("M6 3h9l4 4v14H6z")}{p("M14 3v5h5")}{p("M9 12h7M9 16h7")}</>,
  exam: <>{p("M5 21V4")}{p("M5 4h12l-2.5 4L17 12H5")}</>,
  flame: <>{p("M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-8.5z")}</>,
  rank: <>{p("M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z")}{p("M9 12l2 2 4-4")}</>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" />{p("M3 10h18M8 3v4M16 3v4")}</>,
  trophy: <>{p("M8 4h8v5a4 4 0 0 1-8 0z")}{p("M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4")}{p("M12 13v4M8 21h8M10 17h4")}</>,
  compass: <><circle cx="12" cy="12" r="9" />{p("M15.5 8.5l-2 5-5 2 2-5z")}</>,
  review: <>{p("M4 12a8 8 0 0 1 14-5.3L20 9")}{p("M20 4v5h-5")}{p("M20 12a8 8 0 0 1-14 5.3L4 15")}{p("M4 20v-5h5")}</>,
  folder: <>{p("M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z")}</>,
  star: <>{p("M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z")}</>,
  check: <>{p("M5 12.5l4.5 4.5L19 7.5")}</>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" />{p("M8 11V8a4 4 0 0 1 8 0v3")}</>,
  crown: <>{p("M4 8l4.5 4L12 5l3.5 7L20 8l-2 10H6z")}{p("M6 21h12")}</>,
  phone: <>{p("M6 3h4l1.5 5-2.5 1.5a11 11 0 0 0 5.5 5.5L16 12.500l5 1.500v4a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z")}</>,
  facebook: <>{p("M14 21v-7h3l.6-3.500H14V8.500c0-1 .5-1.800 1.900-1.800h1.800V3.600C17 3.500 16.200 3.400 15.300 3.400c-2.800 0-4.800 1.700-4.800 4.700v2.400H7.500V14h3v7z")}</>,
  telegram: <>{p("M21 4L3 11.200l5.500 1.900L18 7l-7 7.500.500 5.500 3-3.500 3.500 2.500z")}</>,
  bulb: <>{p("M9 18h6M10 21h4")}{p("M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z")}</>,
  clock: <><circle cx="12" cy="12" r="9" />{p("M12 7v5l3 2")}</>,
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}
