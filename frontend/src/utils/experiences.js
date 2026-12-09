import api from "./api";
import { readContent, removeContent, writeContent } from "./contentCache";

const EXPERIENCES_CACHE_KEY = "experiences-data-v1";
let experiencesPromise;

export const getCachedExperiences = () =>
  readContent(EXPERIENCES_CACHE_KEY, "experiences", (data) => (Array.isArray(data) ? data : null)) ||
  [];

export const loadExperiences = async () => {
  if (!experiencesPromise) {
    experiencesPromise = api
      .get("/experiences")
      .then(({ data }) => {
        writeContent(EXPERIENCES_CACHE_KEY, data);
        return data;
      })
      .catch((error) => {
        experiencesPromise = null;
        throw error;
      });
  }

  return experiencesPromise;
};

export const prefetchExperiences = () => loadExperiences().catch(() => {});

export const invalidateExperiencesCache = () => {
  experiencesPromise = null;
  removeContent(EXPERIENCES_CACHE_KEY);
};
