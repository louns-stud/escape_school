import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadCourse } from "../../src/content/course-loader.js";
import { DataLoadError } from "../../src/content/data-loader.js";

const REAL_TEXT = readFileSync("public/data/courses/egypte-antique.json", "utf8");

const respond = (body, init = { status: 200 }) => async () => new Response(body, init);

async function errorOf(promise) {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  return null;
}

describe("loadCourse", () => {
  it("returns the validated course", async () => {
    const course = await loadCourse("/x.json", { fetchFn: respond(REAL_TEXT) });
    expect(course.id).toBe("egypte-antique");
    expect(course.puzzles).toHaveLength(5);
  });

  it("reports a network failure as content-load-failed", async () => {
    const error = await errorOf(
      loadCourse("/x.json", {
        fetchFn: async () => {
          throw new TypeError("Failed to fetch");
        },
      }),
    );
    expect(error).toBeInstanceOf(DataLoadError);
    expect(error.errorKey).toBe("content-load-failed");
  });

  it("reports an HTTP error as content-load-failed", async () => {
    const error = await errorOf(loadCourse("/x.json", { fetchFn: respond("nope", { status: 404 }) }));
    expect(error.errorKey).toBe("content-load-failed");
    expect(error.message).toMatch(/404/);
  });

  it("reports truncated JSON as content-invalid", async () => {
    const error = await errorOf(loadCourse("/x.json", { fetchFn: respond(REAL_TEXT.slice(0, 200)) }));
    expect(error.errorKey).toBe("content-invalid");
  });

  it("reports a schema violation as content-invalid", async () => {
    const error = await errorOf(loadCourse("/x.json", { fetchFn: respond(JSON.stringify({ schemaVersion: 1 })) }));
    expect(error.errorKey).toBe("content-invalid");
  });

  it("rethrows an abort untouched", async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchFn = async (url, { signal }) => {
      signal.throwIfAborted();
      return new Response(REAL_TEXT);
    };
    const error = await errorOf(loadCourse("/x.json", { signal: controller.signal, fetchFn }));
    expect(error).not.toBeInstanceOf(DataLoadError);
    expect(error.name).toBe("AbortError");
  });
});
