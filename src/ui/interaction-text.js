import { INTERACTION, PROMPTS } from "../content/fr.js";

// Text shown while looking at an object (description comes from describeTarget).
export function promptFor(description) {
  return PROMPTS[description.status](description.location);
}

// Text shown when the player presses E on an object that cannot be opened, or null when it can.
export function refusalFor(description) {
  if (description.status === "locked") return INTERACTION.locked(description.missing);
  if (description.status === "solved") return INTERACTION.solved(description.title);
  return null;
}
