import { describe, expect, it } from "vitest";
import { promptFor, refusalFor } from "../../src/ui/interaction-text.js";

const base = { puzzleId: "p", location: "Stèle gravée", title: "La Stèle de Rosette", missing: [] };

describe("promptFor", () => {
  it("invites to examine an open puzzle", () => {
    expect(promptFor({ ...base, status: "available" })).toBe("E · Examiner : Stèle gravée");
  });

  it("says when an object is locked or solved, in words and not by color", () => {
    expect(promptFor({ ...base, status: "locked" })).toBe("Verrouillé : Stèle gravée");
    expect(promptFor({ ...base, status: "solved" })).toBe("Résolu : Stèle gravée");
  });
});

describe("refusalFor", () => {
  it("lists what to solve first", () => {
    expect(refusalFor({ ...base, status: "locked", missing: ["A", "B"] })).toBe("Pas encore : résous d'abord « A », « B ».");
  });

  it("explains a solved object", () => {
    expect(refusalFor({ ...base, status: "solved" })).toBe("Déjà résolu : « La Stèle de Rosette ».");
  });

  it("does not refuse an available puzzle", () => {
    expect(refusalFor({ ...base, status: "available" })).toBeNull();
  });
});
