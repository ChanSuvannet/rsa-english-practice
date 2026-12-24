// How a learner's name is written on the site.
export const fullName = (firstName: string, lastName: string) => `${firstName} ${lastName}`.trim().replace(/\s+/g, " ");

/** The first letter as a reader sees it (a Khmer consonant with its vowel signs stays whole). */
export function initial(name: string): string {
  const first = [...new Intl.Segmenter("km", { granularity: "grapheme" }).segment(name.trim())][0]?.segment ?? "";
  return first.toLocaleUpperCase();
}
