import api from "./api";
import { readContent, removeContent, writeContent } from "./contentCache";

const SKILLS_CACHE_KEY = "skills-data-v1";
let skillsPromise;

export const getCachedSkills = () =>
  readContent(SKILLS_CACHE_KEY, "skills", (data) => (Array.isArray(data) ? data : null)) ||
  [];

export const loadSkills = async () => {
  if (!skillsPromise) {
    skillsPromise = api
      .get("/skills")
      .then(({ data }) => {
        writeContent(SKILLS_CACHE_KEY, data);
        return data;
      })
      .catch((error) => {
        skillsPromise = null;
        throw error;
      });
  }

  return skillsPromise;
};

export const prefetchSkills = () => loadSkills().catch(() => {});

export const invalidateSkillsCache = () => {
  skillsPromise = null;
  removeContent(SKILLS_CACHE_KEY);
};
