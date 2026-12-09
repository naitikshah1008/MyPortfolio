import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import Magnetic from "../components/effects/Magnetic";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Hero from "../components/Hero";
import ProjectCard from "../components/ProjectCard";
import SectionHeader from "../components/SectionHeader";
import CodingProfilesSection from "../components/CodingProfilesSection";
import Reveal from "../components/effects/Reveal";
import Marquee from "../components/effects/Marquee";
import {
  cacheHomepageData,
  getCachedHomepageData,
  loadHomepageData,
} from "../utils/homepage";
import { getCachedExperiences, loadExperiences } from "../utils/experiences";
import { getCachedBlogs, loadBlogs } from "../utils/blogs";
import { getCachedSkills, loadSkills, sortSkills } from "../utils/skills";
import {
  preloadBlogView,
  preloadExperienceView,
  preloadProjectsView,
  preloadSkillsView,
} from "../utils/routePreloaders";
import { formatDateRange, formatFullDate } from "../utils/dates";
import useProfileStore from "../store/profileStore";

const WORK_CATEGORIES = ["work", "internship", "freelance"];

const Home = () => {
  const [cachedHomepageData] = useState(getCachedHomepageData);
  const [featuredProjects, setFeaturedProjects] = useState(
    cachedHomepageData?.featuredProjects || []
  );
  const [allSkills, setAllSkills] = useState(getCachedSkills);
  const [homeSkills, setHomeSkills] = useState(cachedHomepageData?.skills || []);
  const [codingProfiles, setCodingProfiles] = useState(
    cachedHomepageData?.codingProfiles || []
  );
  const [experiences, setExperiences] = useState(getCachedExperiences);
  const [posts, setPosts] = useState(getCachedBlogs);
  const [stats, setStats] = useState(cachedHomepageData?.stats || null);
  const [loading, setLoading] = useState(!cachedHomepageData);
  const setProfile = useProfileStore((state) => state.setProfile);

  useEffect(() => {
    if (cachedHomepageData?.ownerProfile) {
      setProfile(cachedHomepageData.ownerProfile);
    }

    loadHomepageData()
      .then((data) => {
        setFeaturedProjects(data.featuredProjects || []);
        setHomeSkills(data.skills || []);
        setStats(data.stats || null);
        setCodingProfiles(data.codingProfiles || []);
        if (data.ownerProfile) setProfile(data.ownerProfile);
        cacheHomepageData(data);
      })
      .catch(() => {
        if (!cachedHomepageData) toast.error("Couldn't load content. Please refresh.");
      })
      .finally(() => setLoading(false));

    // Secondary sections: shown from saved content, refreshed quietly.
    loadExperiences().then(setExperiences).catch(() => {});
    loadBlogs().then(setPosts).catch(() => {});
    loadSkills().then(setAllSkills).catch(() => {});
  }, [cachedHomepageData, setProfile]);

  const recentRoles = experiences
    .filter((exp) => WORK_CATEGORIES.includes(exp.category))
    .slice(0, 4);
  const recentPosts = posts.slice(0, 3);
  const skills = sortSkills(allSkills.length ? allSkills : homeSkills);
  const half = Math.ceil(skills.length / 2);
  const skillRows = skills.length > 10 ? [skills.slice(0, half), skills.slice(half)] : [skills];

  return (
    <>
      <Hero experiences={experiences} stats={stats} />

      {/* Selected work */}
      <section className="container pb-20 md:pb-28">
        <SectionHeader
          title="Selected work"
          to="/projects"
          linkLabel="All projects"
          onLinkIntent={preloadProjectsView}
        />

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card animate-pulse overflow-hidden">
                <div className="aspect-[16/10] bg-stone-100 dark:bg-dark-700" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/2 rounded bg-stone-200 dark:bg-dark-700" />
                  <div className="h-3 rounded bg-stone-200 dark:bg-dark-700" />
                  <div className="h-3 w-4/5 rounded bg-stone-200 dark:bg-dark-700" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project, index) => (
              <Reveal key={project._id} delay={index * 110} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Experience summary */}
      {recentRoles.length > 0 && (
        <section className="container pb-20 md:pb-28">
          <SectionHeader
            title="Experience"
            to="/experience"
            linkLabel="Full experience"
            onLinkIntent={preloadExperienceView}
          />
          <ul className="divide-y divide-stone-200 dark:divide-dark-700">
            {recentRoles.map((exp, index) => (
              <Reveal
                as="li"
                key={exp._id}
                delay={index * 90}
                className="group relative grid gap-1 py-4 transition-[padding] duration-300 before:absolute before:inset-y-3 before:left-0 before:w-[2px] before:origin-top before:scale-y-0 before:rounded-full before:bg-gradient-to-b before:from-primary-500 before:to-violet-400 before:transition-transform before:duration-300 hover:pl-4 hover:before:scale-y-100 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
              >
                <p className="min-w-0">
                  <span className="font-medium text-zinc-900 dark:text-dark-50">
                    {exp.title}
                  </span>
                  {exp.organization && (
                    <span className="muted"> · {exp.organization}</span>
                  )}
                </p>
                <p className="font-mono text-[13px] text-zinc-500 dark:text-dark-400">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </p>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      {/* Toolkit */}
      {skills.length > 0 && (
        <section className="container pb-20 md:pb-28">
          <SectionHeader
            title="Toolkit"
            to="/skills"
            linkLabel="All skills"
            onLinkIntent={preloadSkillsView}
          />
          <Reveal className="space-y-3">
            {skillRows.map((row, index) => (
              <Marquee
                key={index}
                items={row}
                reverse={index % 2 === 1}
                renderItem={(skill) => (
                  <span className="glass-surface inline-flex items-center rounded-lg px-3.5 py-2 font-mono text-[13px] text-zinc-700 transition-colors hover:border-primary-300 hover:text-primary-700 dark:text-dark-200 dark:hover:border-primary-700 dark:hover:text-primary-300">
                    {skill.name}
                  </span>
                )}
              />
            ))}
          </Reveal>
        </section>
      )}

      <CodingProfilesSection profiles={codingProfiles} loading={loading} />

      {/* Writing */}
      {recentPosts.length > 0 && (
        <section className="container pb-20 md:pb-28">
          <SectionHeader
            title="Writing"
            to="/blog"
            linkLabel="All posts"
            onLinkIntent={preloadBlogView}
          />
          <ul className="divide-y divide-stone-200 dark:divide-dark-700">
            {recentPosts.map((post, index) => (
              <Reveal as="li" key={post._id} delay={index * 90}>
                <Link
                  to={`/blog/${post.slug || post._id}`}
                  className="group grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
                >
                  <span className="font-medium text-zinc-900 group-hover:text-primary-700 dark:text-dark-50 dark:group-hover:text-primary-300">
                    {post.title}
                  </span>
                  <span className="font-mono text-[13px] text-zinc-500 dark:text-dark-400">
                    {formatFullDate(post.createdAt)}
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      {/* Contact */}
      <section className="border-t border-stone-200 dark:border-dark-700">
        <Reveal className="container flex flex-col gap-6 py-16 md:flex-row md:items-center md:justify-between md:py-20">
          <div className="max-w-xl">
            <h2 className="section-title text-3xl md:text-4xl">
              Let&apos;s build something <span className="text-gradient">reliable</span>.
            </h2>
            <p className="muted mt-3">
              Have a role, a project, or a question in mind? I&apos;m happy to
              hear about it.
            </p>
          </div>
          <Magnetic className="self-start md:self-auto">
            <Link to="/contact" className="btn-primary btn-shine px-5 py-3">
              Contact me
              <FiArrowRight size={16} />
            </Link>
          </Magnetic>
        </Reveal>
      </section>
    </>
  );
};

export default Home;
