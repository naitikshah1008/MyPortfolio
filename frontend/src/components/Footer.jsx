import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../utils/api";
import useProfileStore from "../store/profileStore";
import { getSocialLinks } from "../utils/social";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const profile = useProfileStore((state) => state.profile);
  const hasLoadedProfile = useProfileStore((state) => state.hasLoadedProfile);
  const loadProfile = useProfileStore((state) => state.loadProfile);

  useEffect(() => {
    if (location.pathname !== "/" && !hasLoadedProfile) {
      loadProfile().catch(() => {});
    }
  }, [hasLoadedProfile, loadProfile, location.pathname]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const { data } = await api.post("/newsletter/subscribe", { email });
      toast.success(data.message || "Subscribed.");
      setEmail("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Couldn't subscribe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const socialLinks = getSocialLinks(profile, { includeHackerrank: true });
  const name = profile?.name || "Naitik Shah";

  return (
    <footer className="border-t border-stone-200 dark:border-dark-700">
      <div className="container grid gap-10 py-12 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-5">
          <p className="font-semibold text-zinc-900 dark:text-dark-50">{name}</p>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {socialLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  {...(link.id === "email"
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                  className="link-quiet"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/contact" className="link-quiet">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubscribe} className="w-full max-w-sm">
          <label htmlFor="footer-email" className="label">
            Get new posts by email
          </label>
          <div className="flex gap-2">
            <input
              id="footer-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input py-2 text-sm"
              disabled={loading}
            />
            <button type="submit" disabled={loading} className="btn-secondary py-2">
              {loading ? "…" : "Subscribe"}
            </button>
          </div>
        </form>
      </div>

      <div className="border-t border-stone-200 dark:border-dark-700">
        <div className="container py-5 text-xs text-zinc-500 dark:text-dark-400">
          © {currentYear} {name}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
