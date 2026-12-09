import { useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../utils/api";
import useProfileStore from "../store/profileStore";
import { getSocialLinks } from "../utils/social";
import Reveal from "../components/effects/Reveal";

const EMPTY = { name: "", email: "", subject: "", message: "" };

// Matches the limits enforced by the API.
const LIMITS = { name: 100, subject: 200, message: 5000 };

const errorMessage = (error) => {
  const data = error.response?.data;
  if (data?.errors?.length) return data.errors[0].msg;
  if (data?.message) return data.message;
  return "Couldn't send your message. Please try again, or email me directly.";
};

const Contact = () => {
  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const profile = useProfileStore((state) => state.profile);

  const socialLinks = getSocialLinks(profile).filter((link) => link.id !== "email");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post("/contacts", formData);
      setFormData(EMPTY);
      setSent(true);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="container page">
      <div className="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <Reveal as="header">
          <h1 className="page-title">Contact</h1>
          <p className="page-lead">
            For roles, collaborations, or questions about my work, email me
            directly or send a message with the form.
          </p>

          <dl className="mt-10 space-y-5 text-[15px]">
            {profile?.email && (
              <div>
                <dt className="eyebrow">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${profile.email}`} className="link">
                    {profile.email}
                  </a>
                </dd>
              </div>
            )}
            {socialLinks.length > 0 && (
              <div>
                <dt className="eyebrow">Elsewhere</dt>
                <dd className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-quiet"
                    >
                      {link.label}
                      <FiArrowUpRight size={14} />
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </Reveal>

        <Reveal delay={150} className="glass-surface rounded-xl p-6 md:p-8">
          {sent ? (
            <div role="status" className="py-10">
              <h2 className="text-xl font-semibold">Thanks, your message is on its way.</h2>
              <p className="muted mt-2">I&apos;ll get back to you soon.</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="btn-secondary mt-6"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="label">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={LIMITS.name}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="label">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="label">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  maxLength={LIMITS.subject}
                  className="input"
                  required
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  maxLength={LIMITS.message}
                  rows={7}
                  className="input-textarea"
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary btn-shine px-5">
                {loading ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </div>
  );
};

export default Contact;
