// Course progress logic shared by the home page and lesson pages.
// Build scripts copy this file into each page. COURSE is a flat ordered list of
// {id, title, level, track, n, built}. Lesson progress is in localStorage "rsa-lesson-<id>".
const lessonKey = (id) => "rsa-lesson-" + id;
function readLesson(storage, id) {
  try { const s = JSON.parse(storage.getItem(lessonKey(id)) || "null"); return s && typeof s === "object" ? s : null; }
  catch (e) { return null; }
}
const isDone = (storage, id) => !!(readLesson(storage, id) || {}).done;
function nextLesson(course, id) {
  const i = course.findIndex((x) => x.id === id);
  return course.slice(i + 1).find((x) => x.built) || null;
}
function continueLesson(course, storage) {
  return course.find((x) => x.built && !isDone(storage, x.id)) || null;
}
function hasStarted(course, storage) {
  return course.some((x) => { const s = readLesson(storage, x.id); return !!s && (s.done || (s.answers && Object.keys(s.answers).length > 0)); });
}
function progress(course, storage, level) {
  const list = course.filter((x) => !level || x.level === level);
  return { done: list.filter((x) => isDone(storage, x.id)).length, total: list.length };
}
if (typeof module !== "undefined") module.exports = { lessonKey, readLesson, isDone, nextLesson, continueLesson, hasStarted, progress };
