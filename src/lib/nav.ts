// Which part of the site an address belongs to, for the mark in the main menu.
const SECTIONS: [name: string, paths: RegExp][] = [
  ["Courses", /^\/(b1|b2|c1|c2|toefl-ielts|placement)(\/|$)/],
  ["Papers", /^\/practice(\/|$)/],
  ["Scholarship", /^\/scholarship(\/|$)/],
  ["Top learners", /^\/(leaders|learner)(\/|$)/],
  ["Review", /^\/review(\/|$)/],
];
export const activeSection = (path: string | null): string | null => SECTIONS.find(([, re]) => path !== null && re.test(path))?.[0] ?? null;

/** aria-current for a link: "page" on its own page, "true" on a page below it or in the same part of the site. */
export const currentMark = (path: string | null, href: string, same = false) =>
  path === href ? ("page" as const) : same || (href !== "/" && !href.includes("#") && path?.startsWith(`${href}/`)) ? ("true" as const) : undefined;
