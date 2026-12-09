import api from "./api";
import { readContent, removeContent, writeContent } from "./contentCache";
import { SKILL_DISPLAY_ORDER } from "./constants";

const getSkillRank = (skillName) => {
  const index = SKILL_DISPLAY_ORDER.findIndex(
    (name) => name.toLowerCase() === skillName?.toLowerCase()
  );
  return index === -1 ? SKILL_DISPLAY_ORDER.length : index;
};

/** Most important skills first (SKILL_DISPLAY_ORDER), then admin order, then name. */
export const sortSkills = (items) =>
  [...items].sort(
    (a, b) =>
      getSkillRank(a.name) - getSkillRank(b.name) ||
      (a.order ?? 0) - (b.order ?? 0) ||
      (a.name || "").localeCompare(b.name || "")
  );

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
