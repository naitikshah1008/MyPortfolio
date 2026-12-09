import snapshot from "../data/snapshot.json";

// Content shown before the API answers comes from one of two places:
//   1. this browser's cache (localStorage) from a previous visit, or
//   2. the snapshot built into the site at deploy time.
// Whichever is newer wins. Pages then refresh from the API in the background.

const readSnapshot = (key) => {
  const entry = snapshot?.[key];
  if (!entry || entry.value === undefined) return null;
  return {
    data: entry.value,
    savedAt: Date.parse(entry.generatedAt) || 0,
  };
};

const readLocal = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);

    if (parsed && typeof parsed === "object" && "savedAt" in parsed && "data" in parsed) {
      return parsed;
    }

    // Entries written before timestamps were added: treat as oldest.
    return { data: parsed, savedAt: 0 };
  } catch {
    return null;
  }
};

/**
 * Returns the freshest usable content for a page, or null.
 * @param {string} cacheKey localStorage key
 * @param {string} snapshotKey key in snapshot.json
 * @param {(data: any) => any} select turns stored data into page data;
 *   return null/undefined/empty array when it isn't usable
 */
export const readContent = (cacheKey, snapshotKey, select = (data) => data) => {
  const usable = (entry) => {
    if (!entry) return null;
    try {
      const data = select(entry.data);
      if (data == null || (Array.isArray(data) && data.length === 0)) return null;
      return { data, savedAt: entry.savedAt };
    } catch {
      return null;
    }
  };

  const local = usable(readLocal(cacheKey));
  const built = usable(readSnapshot(snapshotKey));

  if (local && (!built || local.savedAt >= built.savedAt)) return local.data;
  return built ? built.data : null;
};

export const writeContent = (cacheKey, data) => {
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // Storage can be full or disabled; caching is optional.
  }
};

export const removeContent = (cacheKey) => {
  try {
    localStorage.removeItem(cacheKey);
  } catch {
    // Ignore storage access errors.
  }
};

/** Raw snapshot value, for lookups such as a single project or blog post. */
export const getSnapshotValue = (snapshotKey) => readSnapshot(snapshotKey)?.data ?? null;
