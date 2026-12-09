// Build-time content snapshot.
//
// Runs before `vite build`. Fetches the public portfolio content from the API
// and saves it to src/data/snapshot.json, which is bundled into the site. Pages
// render this immediately, so visitors never wait on the backend (cold starts,
// outages) to see content; fresh data still loads from the API in the
// background.
//
// This script never fails the build: if the API is unreachable, or returns
// something unexpected, the previously saved snapshot for that item is kept.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_API_URL = "https://portfolio-server-sigma-liart.vercel.app";
const API_URL = (process.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
const OUTPUT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../src/data/snapshot.json"
);
const TIMEOUT_MS = 20_000; // generous: the first request may hit a cold start

const isArray = (value) => Array.isArray(value);

const SOURCES = {
  homepage: {
    path: "/api/homepage",
    isValid: (value) =>
      Boolean(value?.ownerProfile) &&
      isArray(value.featuredProjects) &&
      isArray(value.skills),
  },
  projects: { path: "/api/projects", isValid: isArray },
  skills: { path: "/api/skills", isValid: isArray },
  experiences: { path: "/api/experiences", isValid: isArray },
  blogs: { path: "/api/blogs", isValid: isArray },
};

const readPrevious = async () => {
  try {
    const parsed = JSON.parse(await readFile(OUTPUT, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const fetchJson = async (path, attempts = 2) => {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(`${API_URL}${path}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
};

const main = async () => {
  const previous = await readPrevious();
  const snapshot = {};
  let refreshed = 0;

  await Promise.all(
    Object.entries(SOURCES).map(async ([key, { path, isValid }]) => {
      try {
        const value = await fetchJson(path);
        if (!isValid(value)) throw new Error("unexpected response shape");
        snapshot[key] = { generatedAt: new Date().toISOString(), value };
        refreshed += 1;
      } catch (error) {
        if (previous[key]) snapshot[key] = previous[key];
        console.warn(
          `[snapshot] ${key}: ${error.message} — ${
            previous[key] ? "keeping previous snapshot" : "no snapshot available"
          }`
        );
      }
    })
  );

  // Stable key order keeps diffs readable.
  const ordered = Object.fromEntries(
    Object.keys(SOURCES)
      .filter((key) => snapshot[key])
      .map((key) => [key, snapshot[key]])
  );

  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(ordered, null, 2)}\n`);
  console.log(
    `[snapshot] refreshed ${refreshed}/${Object.keys(SOURCES).length} from ${API_URL}`
  );
};

main().catch((error) => {
  // Never block a deploy because of the snapshot.
  console.warn(`[snapshot] skipped: ${error.message}`);
});
