// errorKey maps to a French message in src/content/fr.js.
export class DataLoadError extends Error {
  constructor(errorKey, message, options) {
    super(message, options);
    this.name = "DataLoadError";
    this.errorKey = errorKey;
  }
}

async function readJson(response, keys) {
  try {
    return await response.json();
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new DataLoadError(keys.invalid, "File is not valid JSON", { cause: error });
  }
}

function validated(data, { validate, FormatError, keys }) {
  try {
    return validate(data);
  } catch (error) {
    if (error instanceof FormatError) throw new DataLoadError(keys.invalid, error.message, { cause: error });
    throw error;
  }
}

// Fetches a JSON file and validates it. `keys` names the player-facing error for a failed
// fetch and for unusable content. An aborted request is rethrown untouched: the caller
// cancelled on purpose and nothing went wrong.
export async function loadJson(url, { validate, FormatError, keys, signal, fetchFn = fetch }) {
  let response;
  try {
    response = await fetchFn(url, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new DataLoadError(keys.failed, `Could not fetch ${url}`, { cause: error });
  }
  if (!response.ok) throw new DataLoadError(keys.failed, `Fetching ${url} returned HTTP ${response.status}`);
  return validated(await readJson(response, keys), { validate, FormatError, keys });
}
