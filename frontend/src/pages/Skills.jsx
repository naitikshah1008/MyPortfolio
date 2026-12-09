import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Reveal from "../components/effects/Reveal";
import { getCachedSkills, loadSkills, sortSkills } from "../utils/skills";
import {
  SKILL_CATEGORY_OPTIONS,
  getCanonicalSkillCategory,
} from "../utils/constants";

// Group skills under the canonical categories (legacy category names map in).
const groupSkills = (skills) => {
  const groups = SKILL_CATEGORY_OPTIONS.map((option) => ({
    id: option.value,
    label: option.label,
    skills: [],
  }));
  const other = { id: "other", label: "Other", skills: [] };

  skills.forEach((skill) => {
    const canonical = getCanonicalSkillCategory(skill.category);
    const group = groups.find((item) => item.id === canonical) || other;
    group.skills.push(skill);
  });

  return [...groups, other]
    .filter((group) => group.skills.length > 0)
    .map((group) => ({ ...group, skills: sortSkills(group.skills) }));
};

const Skills = () => {
  const [skills, setSkills] = useState(getCachedSkills);
  const [loading, setLoading] = useState(skills.length === 0);

  useEffect(() => {
    loadSkills()
      .then(setSkills)
      .catch(() => {
        // Keep showing saved content quietly if the refresh fails.
        if (skills.length === 0) toast.error("Failed to load skills");
      })
      .finally(() => setLoading(false));
  }, []);

  const groups = groupSkills(skills);

  return (
    <div className="container page">
      <Reveal as="header" className="page-header">
        <h1 className="page-title">Skills</h1>
        <p className="page-lead">
          The languages, frameworks, and infrastructure I use to build and run
          software.
        </p>
      </Reveal>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-dark-700" />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <p className="muted py-16">No skills listed yet.</p>
      ) : (
        <dl className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-dark-700 dark:border-dark-700">
          {groups.map((group, index) => (
            <Reveal
              key={group.id}
              delay={index * 80}
              className="grid gap-3 py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8"
            >
              <dt className="text-sm font-medium text-zinc-900 dark:text-dark-50">
                {group.label}
              </dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <li
                      key={skill._id}
                      className="glass-surface rounded-lg px-3 py-1.5 font-mono text-[13px] text-zinc-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:text-primary-700 dark:text-dark-200 dark:hover:border-primary-700 dark:hover:text-primary-300"
                    >
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </dd>
            </Reveal>
          ))}
        </dl>
      )}
    </div>
  );
};

export default Skills;
