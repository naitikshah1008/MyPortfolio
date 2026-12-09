const toUrl = (value, base) => {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${base}${value.replace(/^@/, "")}`;
};

/** Links shown in the hero, contact page and footer, in display order. */
export const getSocialLinks = (profile, { includeHackerrank = false } = {}) =>
  [
    profile?.github && {
      id: "github",
      label: "GitHub",
      href: toUrl(profile.github, "https://github.com/"),
    },
    profile?.linkedin && {
      id: "linkedin",
      label: "LinkedIn",
      href: toUrl(profile.linkedin, "https://www.linkedin.com/in/"),
    },
    includeHackerrank &&
      profile?.hackerrank && {
        id: "hackerrank",
        label: "HackerRank",
        href: toUrl(profile.hackerrank, "https://www.hackerrank.com/"),
      },
    profile?.email && {
      id: "email",
      label: "Email",
      href: `mailto:${profile.email}`,
    },
  ].filter(Boolean);

const WORK_CATEGORIES = ["work", "internship", "freelance"];

const endTime = (exp) =>
  exp.current || !exp.endDate ? Infinity : new Date(exp.endDate).getTime() || 0;

/**
 * Headline role for the hero: the current job if there is one, otherwise the
 * most recent one (flagged with `previous: true`).
 */
export const getHeadlineRole = (experiences = []) => {
  const work = experiences.filter((exp) => WORK_CATEGORIES.includes(exp.category));
  if (work.length === 0) return null;
  const latest = [...work].sort((a, b) => endTime(b) - endTime(a))[0];
  return {
    title: latest.title,
    organization: latest.organization,
    previous: !(latest.current || !latest.endDate),
  };
};

/** Distinct employers, most recent first. */
export const getEmployers = (experiences = []) => [
  ...new Set(
    experiences
      .filter((exp) => WORK_CATEGORIES.includes(exp.category) && exp.organization)
      .sort((a, b) => endTime(b) - endTime(a))
      .map((exp) => exp.organization)
  ),
];
