import { Link } from "react-router-dom";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import useProfileStore from "../store/profileStore";
import { getEmployers, getHeadlineRole, getSocialLinks } from "../utils/social";
import HeroCanvas from "./effects/HeroCanvas";
import ScrambleText from "./effects/ScrambleText";
import Magnetic from "./effects/Magnetic";
import CountUp from "./effects/CountUp";
import Reveal from "./effects/Reveal";
import usePointerEffects from "./effects/usePointerEffects";

const AnimatedName = ({ name }) => (
  <h1
    aria-label={name}
    className="hero-name text-[2.9rem] font-semibold leading-[1.02] tracking-tight [perspective:600px] sm:text-6xl md:text-7xl"
  >
    {name.split(" ").map((word, wordIndex, words) => {
      const offset = words.slice(0, wordIndex).join(" ").length + (wordIndex ? 1 : 0);
      return (
        <span key={wordIndex} aria-hidden="true" className="inline-block whitespace-nowrap">
          {word.split("").map((char, charIndex) => (
            <span key={charIndex} className="char" style={{ "--i": offset + charIndex }}>
              {char}
            </span>
          ))}
          {wordIndex < words.length - 1 && <span className="char">&nbsp;</span>}
        </span>
      );
    })}
  </h1>
);

const Hero = ({ experiences = [], stats }) => {
  const profile = useProfileStore((state) => state.profile);
  const photoEffects = usePointerEffects({ tilt: 10 });

  const name = profile?.name || "Naitik Shah";
  const bio = profile?.bio || "";
  const profileImage = profile?.profileImage?.url;
  const socialLinks = getSocialLinks(profile);
  const headline = getHeadlineRole(experiences);
  const employers = getEmployers(experiences);

  const roleLine = headline
    ? headline.previous
      ? `${headline.title} · previously at ${headline.organization}`
      : `${headline.title} at ${headline.organization}`
    : profile?.title || "Software Engineer";

  const facts = [
    stats?.yearsExperience > 0 && {
      value: stats.yearsExperience,
      suffix: "+",
      label: "Years of experience",
    },
    stats?.totalProjects > 0 && { value: stats.totalProjects, label: "Projects" },
    employers.length > 0 && { value: employers.length, label: "Organizations" },
  ].filter(Boolean);

  return (
    <section className="relative -mt-16 overflow-hidden pt-16">
      {/* Backdrop fades to transparent so it melts into the site-wide background. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 [-webkit-mask-image:linear-gradient(to_bottom,#000_55%,transparent)] [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
      >
        {/* Static fallback colour (visible if WebGL is unavailable). */}
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_80%_30%,rgba(192,205,251,0.55),transparent_70%)] dark:bg-[radial-gradient(60%_70%_at_80%_30%,rgba(42,60,170,0.35),transparent_70%)]" />
        <HeroCanvas />
      </div>

      <div className="container relative pb-20 pt-14 md:pb-28 md:pt-24">
        <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_auto] md:gap-16">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-2.5">
              {headline && !headline.previous && <span className="live-dot" aria-hidden="true" />}
              <ScrambleText text={roleLine} />
            </p>

            <div className="mt-5">
              <AnimatedName name={name} />
            </div>

            {bio && (
              <Reveal delay={350}>
                <p className="mt-7 text-lg leading-relaxed text-zinc-600 text-pretty dark:text-dark-300 md:text-[1.2rem] md:leading-[1.7]">
                  {bio}
                </p>
              </Reveal>
            )}

            <Reveal delay={500} className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link to="/projects" className="btn-primary btn-shine px-5 py-3">
                  View projects
                  <FiArrowRight size={16} />
                </Link>
              </Magnetic>
              <Magnetic strength={0.2}>
                <Link to="/contact" className="btn-secondary px-5 py-3">
                  Get in touch
                </Link>
              </Magnetic>
            </Reveal>

            {socialLinks.length > 0 && (
              <Reveal as="ul" delay={620} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      {...(link.id === "email"
                        ? {}
                        : { target: "_blank", rel: "noopener noreferrer" })}
                      className="link-quiet"
                    >
                      {link.id === "email" ? profile.email : link.label}
                      {link.id !== "email" && <FiArrowUpRight size={14} />}
                    </a>
                  </li>
                ))}
              </Reveal>
            )}
          </div>

          {profileImage && (
            <Reveal delay={200} className="order-first md:order-none">
              <div
                className="tilt photo-ring w-fit"
                onPointerMove={photoEffects.onPointerMove}
                onPointerLeave={photoEffects.onPointerLeave}
              >
                <div className="relative overflow-hidden rounded-[1.3rem] bg-stone-100 dark:bg-dark-800">
                  <img
                    src={profileImage}
                    alt={name}
                    width="260"
                    height="325"
                    className="h-32 w-32 object-cover object-top md:h-[325px] md:w-[260px]"
                  />
                  <div className="tilt-glare" />
                </div>
              </div>
            </Reveal>
          )}
        </div>

        {facts.length > 0 && (
          <Reveal
            as="dl"
            delay={750}
            className="glass-surface mt-14 grid max-w-2xl divide-x divide-stone-200 rounded-2xl dark:divide-dark-700 md:mt-20"
            style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
          >
            {facts.map((fact) => (
              <div key={fact.label} className="px-4 py-4 sm:px-6 sm:py-5">
                <dt className="sr-only">{fact.label}</dt>
                <dd className="text-gradient text-3xl font-semibold tracking-tight sm:text-4xl">
                  <CountUp value={fact.value} suffix={fact.suffix} />
                </dd>
                <dd className="mt-1 text-xs text-zinc-500 dark:text-dark-400 sm:text-sm">
                  {fact.label}
                </dd>
              </div>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
};

export default Hero;
