import { CourseFormatError, validateCourse } from "../game/course-schema.js";
import { loadJson } from "./data-loader.js";

export const COURSE_URL = `${import.meta.env.BASE_URL}data/courses/egypte-antique.json`;

const KEYS = { failed: "content-load-failed", invalid: "content-invalid" };

export function loadCourse(url = COURSE_URL, { signal, fetchFn } = {}) {
  return loadJson(url, { validate: validateCourse, FormatError: CourseFormatError, keys: KEYS, signal, fetchFn });
}
