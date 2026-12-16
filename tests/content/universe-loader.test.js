import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DataLoadError } from "../../src/content/data-loader.js";
import { loadUniverse } from "../../src/content/universe-loader.js";

const TEXT = readFileSync("public/data/universes/archaeology.json", "utf8");
const respond = (body, init = { status: 200 }) => async () => new Response(body, init);

async function errorOf(promise) {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  return null;
}

describe("loadUniverse", () => {
  it("returns the validated universe", async () => {
    const universe = await loadUniverse("/u.json", { fetchFn: respond(TEXT) });
    expect(universe.props).toHaveLength(5);
  });

  it("maps a network failure and an HTTP error to universe-load-failed", async () => {
    const network = await errorOf(
      loadUniverse("/u.json", {
        fetchFn: async () => {
          throw new TypeError("Failed to fetch");
        },
      }),
    );
    expect(network).toBeInstanceOf(DataLoadError);
    expect(network.errorKey).toBe("universe-load-failed");
    expect((await errorOf(loadUniverse("/u.json", { fetchFn: respond("x", { status: 500 }) }))).errorKey).toBe("universe-load-failed");
  });

  it("maps broken JSON and schema violations to universe-invalid", async () => {
    expect((await errorOf(loadUniverse("/u.json", { fetchFn: respond(TEXT.slice(0, 50)) }))).errorKey).toBe("universe-invalid");
    expect((await errorOf(loadUniverse("/u.json", { fetchFn: respond("{}") }))).errorKey).toBe("universe-invalid");
  });
});
