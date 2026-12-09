import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { FiMenu, FiX, FiSun, FiMoon } from "react-icons/fi";
import useThemeStore from "../store/themeStore";
import useProfileStore from "../store/profileStore";
import { preloadViewForPath } from "../utils/routePreloaders";

const navLinks = [
  { path: "/projects", label: "Projects" },
  { path: "/experience", label: "Experience" },
  { path: "/skills", label: "Skills" },
  { path: "/blog", label: "Writing" },
  { path: "/contact", label: "Contact" },
];

const desktopLinkClass = ({ isActive }) =>
  `relative rounded-full px-3 py-1.5 text-sm transition-colors ${
    isActive
      ? "bg-zinc-900/[0.06] font-medium text-zinc-900 dark:bg-white/[0.08] dark:text-dark-50"
      : "text-zinc-600 hover:text-zinc-900 dark:text-dark-300 dark:hover:text-dark-50"
  }`;

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef(null);
  const location = useLocation();
  const { theme, toggleTheme } = useThemeStore();
  const profile = useProfileStore((state) => state.profile);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      progressRef.current?.style.setProperty("--progress", progress.toFixed(4));
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [location.pathname]);

  // Close the mobile menu on navigation.
  useEffect(() => setIsOpen(false), [location.pathname]);

  const ThemeIcon = theme === "dark" ? FiSun : FiMoon;
  const themeLabel = `Switch to ${theme === "dark" ? "light" : "dark"} theme`;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        scrolled || isOpen
          ? "border-stone-200/80 bg-stone-50/75 backdrop-blur-xl dark:border-dark-700/80 dark:bg-dark-900/70"
          : "border-transparent bg-transparent"
      }`}
    >
      <nav className="container flex h-16 items-center justify-between">
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-dark-50"
        >
          <span
            aria-hidden="true"
            className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-900 font-mono text-[11px] font-medium text-white transition-transform duration-300 group-hover:rotate-[-8deg] dark:bg-dark-50 dark:text-dark-900"
          >
            NS
          </span>
          {profile?.name || "Naitik Shah"}
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onMouseEnter={() => preloadViewForPath(link.path)}
              onFocus={() => preloadViewForPath(link.path)}
              className={desktopLinkClass}
            >
              {link.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={toggleTheme}
            className="icon-btn ml-2"
            aria-label={themeLabel}
          >
            <ThemeIcon size={17} className="transition-transform duration-500 hover:rotate-45" />
          </button>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <button type="button" onClick={toggleTheme} className="icon-btn" aria-label={themeLabel}>
            <ThemeIcon size={17} />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="icon-btn -mr-2"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </nav>

      {isOpen && (
        <div className="border-t border-stone-200 dark:border-dark-700 md:hidden">
          <div className="container flex flex-col py-3">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onTouchStart={() => preloadViewForPath(link.path)}
                className={({ isActive }) =>
                  `py-2.5 text-[15px] ${
                    isActive
                      ? "font-medium text-zinc-900 dark:text-dark-50"
                      : "text-zinc-600 dark:text-dark-300"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}

      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
    </header>
  );
};

export default Navbar;
