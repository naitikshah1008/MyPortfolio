import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Reveal from "../components/effects/Reveal";
import ProjectCard from "../components/ProjectCard";
import { PROJECT_FILTERS } from "../utils/constants";
import { getCachedProjects, loadProjects } from "../utils/projects";

const Projects = () => {
  const [projects, setProjects] = useState(getCachedProjects);
  const [loading, setLoading] = useState(projects.length === 0);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadProjects()
      .then(setProjects)
      .catch(() => {
        // Keep showing saved content quietly if the refresh fails.
        if (projects.length === 0) toast.error("Failed to load projects");
      })
      .finally(() => setLoading(false));
  }, []);

  const countFor = (category) =>
    category.id === "all"
      ? projects.length
      : projects.filter((project) => category.categories.includes(project.category))
          .length;

  // Hide empty categories so every tab leads somewhere.
  const categories = PROJECT_FILTERS.filter(
    (category) => category.id === "all" || countFor(category) > 0
  );
  const selectedCategory =
    categories.find((category) => category.id === filter) || categories[0];
  const visibleProjects =
    selectedCategory.id === "all"
      ? projects
      : projects.filter((project) =>
          selectedCategory.categories.includes(project.category)
        );

  return (
    <div className="container page">
      <Reveal as="header" className="page-header">
        <h1 className="page-title">Projects</h1>
        <p className="page-lead">
          Things I&apos;ve built: backend services, full-stack applications,
          and data and ML work.
        </p>
      </Reveal>

      {categories.length > 2 && (
        <div
          role="tablist"
          aria-label="Filter projects"
          className="mb-10 flex flex-wrap gap-x-1 gap-y-2 border-b border-stone-200 dark:border-dark-700"
        >
          {categories.map((category) => {
            const active = selectedCategory.id === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(category.id)}
                className={`-mb-px border-b-2 px-3 pb-3 text-sm transition-colors ${
                  active
                    ? "border-zinc-900 font-medium text-zinc-900 dark:border-dark-50 dark:text-dark-50"
                    : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-dark-400 dark:hover:text-dark-100"
                }`}
              >
                {category.label}
                <span className="ml-1.5 font-mono text-xs text-zinc-400 dark:text-dark-500">
                  {countFor(category)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card animate-pulse overflow-hidden">
              <div className="aspect-[16/10] bg-stone-100 dark:bg-dark-700" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-1/2 rounded bg-stone-200 dark:bg-dark-700" />
                <div className="h-3 rounded bg-stone-200 dark:bg-dark-700" />
              </div>
            </div>
          ))}
        </div>
      ) : visibleProjects.length === 0 ? (
        <p className="muted py-16">No projects to show yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, index) => (
            <Reveal key={project._id} delay={(index % 3) * 110} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;
