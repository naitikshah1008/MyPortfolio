import { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { FiArrowLeft, FiArrowUpRight, FiGithub } from "react-icons/fi";
import { getCachedProject, loadProject } from "../utils/projects";
import { formatProjectCategory } from "../utils/constants";
import { formatMonthYear } from "../utils/dates";

const ProjectDetail = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const initialProject =
    getCachedProject(id) ||
    (state?.project?._id === id ? state.project : null);
  const [result, setResult] = useState({
    id,
    project: initialProject,
    loading: !initialProject,
  });
  const [retry, setRetry] = useState(0);
  const { project, loading, error } = result.id === id
    ? result
    : { project: initialProject, loading: !initialProject };

  useEffect(() => {
    let active = true;
    const cached =
      getCachedProject(id) ||
      (state?.project?._id === id ? state.project : null);
    setResult({ id, project: cached, loading: !cached });
    const fetchProject = async () => {
      try {
        const data = await loadProject(id);
        if (active) setResult({ id, project: data, loading: false });
      } catch (error) {
        if (!active) return;
        const missing = error.response?.status === 404;
        setResult({
          id,
          project: missing ? null : cached,
          loading: false,
          // Saved content is already on screen; only surface the error otherwise.
          error:
            missing || cached
              ? null
              : "Unable to load project details. Please try again.",
        });
      }
    };

    fetchProject();
    return () => {
      active = false;
    };
  }, [id, state, retry]);

  if (loading) {
    return (
      <div className="container page max-w-4xl">
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-24 rounded bg-stone-200 dark:bg-dark-700" />
          <div className="h-9 w-2/3 rounded bg-stone-200 dark:bg-dark-700" />
          <div className="aspect-[16/9] rounded-xl bg-stone-200 dark:bg-dark-700" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container page max-w-4xl">
        <h1 className="page-title">
          {error ? "Couldn't load this project" : "Project not found"}
        </h1>
        <p className="page-lead">
          {error || "It may have been removed or the link is incorrect."}
        </p>
        <div className="mt-8 flex gap-3">
          {error && (
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="btn-secondary"
            >
              Try again
            </button>
          )}
          <Link to="/projects" className="btn-primary">
            All projects
          </Link>
        </div>
      </div>
    );
  }

  const body = project.fullDescription || project.description;
  const gallery = (project.images || []).filter(
    (image) => image && image !== project.image
  );
  const meta = [
    formatProjectCategory(project.category),
    formatMonthYear(project.projectDate || project.createdAt),
  ].filter(Boolean);

  return (
    <article className="container page max-w-4xl">
      <Link to="/projects" className="link-quiet text-sm">
        <FiArrowLeft size={14} />
        All projects
      </Link>

      <header className="mt-8">
        <p className="eyebrow">{meta.join(" · ")}</p>
        <h1 className="page-title mt-3">{project.title}</h1>

        {(project.links?.github || project.links?.live) && (
          <div className="mt-6 flex flex-wrap gap-3">
            {project.links?.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Visit live site
                <FiArrowUpRight size={15} />
              </a>
            )}
            {project.links?.github && (
              <a
                href={project.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <FiGithub size={15} />
                Source code
              </a>
            )}
          </div>
        )}
      </header>

      {project.image && (
        <img
          src={project.image}
          alt={`${project.title} screenshot`}
          className="mt-10 w-full rounded-xl border border-stone-200 dark:border-dark-700"
        />
      )}

      <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_220px]">
        <div className="content-display text-[16.5px] leading-[1.8] text-zinc-700 dark:text-dark-200">
          {body}
        </div>

        {project.techStack?.length > 0 && (
          <aside>
            <h2 className="eyebrow">Built with</h2>
            <ul className="mt-3 space-y-1.5 font-mono text-[13px] text-zinc-700 dark:text-dark-200">
              {project.techStack.map((tech, index) => (
                <li key={`${tech}-${index}`}>{tech}</li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {gallery.length > 0 && (
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {gallery.map((image, index) => (
            <img
              key={`${image}-${index}`}
              src={image}
              alt=""
              loading="lazy"
              className="w-full rounded-xl border border-stone-200 dark:border-dark-700"
            />
          ))}
        </div>
      )}
    </article>
  );
};

export default ProjectDetail;
