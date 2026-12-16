import { CourseFormatError, validateCourse } from "../game/course-schema.js";

export const COURSE_URL = `${import.meta.env.BASE_URL}data/courses/egypte-antique.json`;

// errorKey maps to a French message in src/content/fr.js.
export class CourseLoadError extends Error {
  constructor(errorKey, message, options) {
    super(message, options);
    this.name = "CourseLoadError";
    this.errorKey = errorKey;
  }
}

async function readJson(response) {
  try {
    return await response.json();
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new CourseLoadError("content-invalid", "Course file is not valid JSON", { cause: error });
  }
}

// An aborted request is rethrown untouched: the caller cancelled on purpose and nothing went wrong.
export async function loadCourse(url = COURSE_URL, { signal, fetchFn = fetch } = {}) {
  let response;
  try {
    response = await fetchFn(url, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CourseLoadError("content-load-failed", `Could not fetch ${url}`, { cause: error });
  }
  if (!response.ok) {
    throw new CourseLoadError("content-load-failed", `Fetching ${url} returned HTTP ${response.status}`);
  }
  const data = await readJson(response);
  try {
    return validateCourse(data);
  } catch (error) {
    if (error instanceof CourseFormatError) {
      throw new CourseLoadError("content-invalid", error.message, { cause: error });
    }
    throw error;
  }
}
