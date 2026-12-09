import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Reveal from "../components/effects/Reveal";
import { getCachedExperiences, loadExperiences } from "../utils/experiences";
import { formatDateRange } from "../utils/dates";

// Work-type entries are shown together; everything else gets its own section.
const SECTIONS = [
  { id: "work", title: "Work", categories: ["work", "internship", "freelance"] },
  { id: "education", title: "Education", categories: ["education"] },
  { id: "certification", title: "Certifications", categories: ["certification"] },
  { id: "achievement", title: "Awards", categories: ["achievement"] },
  { id: "volunteer", title: "Volunteering", categories: ["volunteer"] },
  { id: "project", title: "Other projects", categories: ["project"] },
];
const KNOWN = SECTIONS.flatMap((section) => section.categories);

const buildSections = (experiences) => {
  const sections = SECTIONS.map((section) => ({
    ...section,
    items: experiences.filter((exp) => section.categories.includes(exp.category)),
  }));
  const other = experiences.filter((exp) => !KNOWN.includes(exp.category));
  if (other.length) sections.push({ id: "other", title: "Other", items: other });
  return sections.filter((section) => section.items.length > 0);
};

const ExperienceEntry = ({ exp }) => (
  <Reveal as="li" className="grid gap-2 py-8 md:grid-cols-[200px_minmax(0,1fr)] md:gap-10">
    <div className="space-y-1 font-mono text-[13px] leading-6 text-zinc-500 dark:text-dark-400">
      <p>{formatDateRange(exp.startDate, exp.endDate, exp.current)}</p>
      {exp.location && <p>{exp.location}</p>}
    </div>

    <div className="min-w-0">
      <h3 className="text-lg font-semibold leading-snug">{exp.title}</h3>
      {(exp.organization || exp.subtitle) && (
        <p className="mt-0.5 text-[15px] text-zinc-700 dark:text-dark-200">
          {[exp.organization, exp.subtitle].filter(Boolean).join(" · ")}
        </p>
      )}

      {exp.description && (
        <p className="content-display mt-3 text-[15px] leading-relaxed text-zinc-600 dark:text-dark-300">
          {exp.description}
        </p>
      )}

      {exp.achievements?.length > 0 && (
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-zinc-600 marker:text-zinc-400 dark:text-dark-300 dark:marker:text-dark-500">
          {exp.achievements.map((achievement, index) => (
            <li key={index}>{achievement}</li>
          ))}
        </ul>
      )}

      {exp.technologies?.length > 0 && (
        <p className="mt-4 font-mono text-[12.5px] leading-relaxed text-zinc-500 dark:text-dark-400">
          {exp.technologies.join(" · ")}
        </p>
      )}
    </div>
  </Reveal>
);

const Experience = () => {
  const [experiences, setExperiences] = useState(getCachedExperiences);
  const [loading, setLoading] = useState(experiences.length === 0);

  useEffect(() => {
    loadExperiences()
      .then(setExperiences)
      .catch(() => {
        // Keep showing saved content quietly if the refresh fails.
        if (experiences.length === 0) toast.error("Failed to load experiences");
      })
      .finally(() => setLoading(false));
  }, []);

  const sections = buildSections(experiences);

  return (
    <div className="container page">
      <Reveal as="header" className="page-header">
        <h1 className="page-title">Experience</h1>
        <p className="page-lead">
          Where I&apos;ve worked, what I built there, and where I studied.
        </p>
      </Reveal>

      {loading ? (
        <div className="space-y-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="h-4 w-1/3 rounded bg-stone-200 dark:bg-dark-700" />
              <div className="h-3 w-2/3 rounded bg-stone-200 dark:bg-dark-700" />
              <div className="h-3 w-1/2 rounded bg-stone-200 dark:bg-dark-700" />
            </div>
          ))}
        </div>
      ) : sections.length === 0 ? (
        <p className="muted py-16">Nothing here yet.</p>
      ) : (
        <div className="space-y-16">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={`exp-${section.id}`}>
              <Reveal className="section-heading mb-0 pb-3">
                <h2 id={`exp-${section.id}`} className="eyebrow">
                  {section.title}
                </h2>
              </Reveal>
              <ul className="divide-y divide-stone-200 dark:divide-dark-700">
                {section.items.map((exp) => (
                  <ExperienceEntry key={exp._id} exp={exp} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default Experience;
