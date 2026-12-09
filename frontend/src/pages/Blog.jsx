import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Reveal from "../components/effects/Reveal";
import { getCachedBlogs, loadBlogs } from "../utils/blogs";
import { formatFullDate } from "../utils/dates";

const Blog = () => {
  const [blogs, setBlogs] = useState(getCachedBlogs);
  const [loading, setLoading] = useState(blogs.length === 0);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadBlogs()
      .then(setBlogs)
      .catch(() => {
        // Keep showing saved content quietly if the refresh fails.
        if (blogs.length === 0) toast.error("Failed to load blogs");
      })
      .finally(() => setLoading(false));
  }, []);

  const term = searchTerm.trim().toLowerCase();
  const filteredBlogs = term
    ? blogs.filter(
        (blog) =>
          blog.title?.toLowerCase().includes(term) ||
          blog.excerpt?.toLowerCase().includes(term) ||
          blog.tags?.some((tag) => tag.toLowerCase().includes(term))
      )
    : blogs;

  return (
    <div className="container page">
      <Reveal as="header" className="page-header">
        <h1 className="page-title">Writing</h1>
        <p className="page-lead">
          Notes on building software: engineering practices, tools, and
          lessons from projects.
        </p>
      </Reveal>

      <div className="max-w-3xl">
        {blogs.length > 4 && (
          <div className="mb-8">
            <label htmlFor="blog-search" className="sr-only">
              Search posts
            </label>
            <input
              id="blog-search"
              type="search"
              placeholder="Search posts"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input max-w-sm"
            />
          </div>
        )}

        {loading ? (
          <div className="space-y-8">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse space-y-3">
                <div className="h-3 w-24 rounded bg-stone-200 dark:bg-dark-700" />
                <div className="h-5 w-2/3 rounded bg-stone-200 dark:bg-dark-700" />
                <div className="h-3 w-full rounded bg-stone-200 dark:bg-dark-700" />
              </div>
            ))}
          </div>
        ) : filteredBlogs.length === 0 ? (
          <p className="muted py-12">
            {term ? "No posts match your search." : "No posts yet."}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-dark-700 dark:border-dark-700">
            {filteredBlogs.map((blog, index) => (
              <Reveal as="li" key={blog._id} delay={index * 80}>
                <Link
                  to={`/blog/${blog.slug || blog._id}`}
                  className="group block py-7"
                >
                  <p className="font-mono text-[13px] text-zinc-500 dark:text-dark-400">
                    {formatFullDate(blog.createdAt)}
                    {blog.readTime ? ` · ${blog.readTime} min read` : ""}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold leading-snug group-hover:text-primary-700 dark:group-hover:text-primary-300">
                    {blog.title}
                  </h2>
                  {blog.excerpt && (
                    <p className="mt-2 line-clamp-3 leading-relaxed text-zinc-600 dark:text-dark-300">
                      {blog.excerpt}
                    </p>
                  )}
                  {blog.tags?.length > 0 && (
                    <p className="mt-3 font-mono text-[12.5px] text-zinc-500 dark:text-dark-400">
                      {blog.tags.slice(0, 4).join(" · ")}
                    </p>
                  )}
                </Link>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Blog;
