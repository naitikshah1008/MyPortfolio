import { Link } from "react-router-dom";
import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import { prefetchProject } from "../utils/projects";
import { loadProjectDetailPage } from "../utils/routePreloaders";
import usePointerEffects from "./effects/usePointerEffects";

const MAX_TECH = 4;

export const projectYear = (project) => {
  const date = new Date(project.projectDate || project.createdAt);
  return Number.isNaN(date.getTime()) ? "" : date.getFullYear();
};

const ProjectCard = ({ project }) => {
  const pointer = usePointerEffects({ tilt: 4 });
  const preloadDetails = () => {
    loadProjectDetailPage().catch(() => {});
    prefetchProject(project._id);
  };

  const tech = project.techStack || [];
  const extraTech = tech.length - MAX_TECH;
  const detailPath = `/projects/${project._id}`;

  return (
    <article
      onPointerMove={pointer.onPointerMove}
      onPointerLeave={pointer.onPointerLeave}
      className="spotlight tilt glass-surface group flex h-full flex-col overflow-hidden rounded-xl transition-shadow duration-300 hover:shadow-[0_24px_60px_-28px_rgba(42,60,170,0.35)]"
    >
      <Link
        to={detailPath}
        state={{ project }}
        onMouseEnter={preloadDetails}
        onFocus={preloadDetails}
        onTouchStart={preloadDetails}
        tabIndex={-1}
        aria-hidden="true"
        className="block aspect-[16/10] overflow-hidden border-b border-stone-200 bg-stone-100 dark:border-dark-700 dark:bg-dark-700"
      >
        {project.image ? (
          <img
            src={project.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center font-medium text-zinc-500 dark:text-dark-300">
            {project.title}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-[17px] font-semibold leading-snug">
            <Link
              to={detailPath}
              state={{ project }}
              onMouseEnter={preloadDetails}
              onFocus={preloadDetails}
              onTouchStart={preloadDetails}
              className="hover:text-primary-700 dark:hover:text-primary-300"
            >
              {project.title}
            </Link>
          </h3>
          <span className="shrink-0 font-mono text-xs text-zinc-500 dark:text-dark-400">
            {projectYear(project)}
          </span>
        </div>

        <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-zinc-600 dark:text-dark-300">
          {project.description}
        </p>

        {tech.length > 0 && (
          <p className="mt-4 font-mono text-[12.5px] leading-relaxed text-zinc-500 dark:text-dark-400">
            {tech.slice(0, MAX_TECH).join(" · ")}
            {extraTech > 0 && ` · +${extraTech}`}
          </p>
        )}

        <div className="mt-auto flex items-center gap-5 pt-5 text-sm">
          <Link
            to={detailPath}
            state={{ project }}
            onMouseEnter={preloadDetails}
            onFocus={preloadDetails}
            className="link-quiet"
          >
            Details
          </Link>
          {project.links?.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link-quiet"
            >
              <FiGithub size={14} />
              Code
            </a>
          )}
          {project.links?.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="link-quiet"
            >
              Live
              <FiArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
