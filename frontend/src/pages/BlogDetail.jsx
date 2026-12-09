import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../utils/api";
import { getSnapshotBlog } from "../utils/blogs";
import { formatFullDate } from "../utils/dates";
import useProfileStore from "../store/profileStore";

const BlogDetail = () => {
  const { id } = useParams();
  const ownerName = useProfileStore((state) => state.profile?.name);
  // Show the post from the snapshot built into the site right away, then
  // refresh it from the API.
  const [blog, setBlog] = useState(() => getSnapshotBlog(id));
  const [loading, setLoading] = useState(() => !getSnapshotBlog(id));

  useEffect(() => {
    let active = true;
    const saved = getSnapshotBlog(id);
    setBlog(saved);
    setLoading(!saved);

    api
      .get(`/blogs/${encodeURIComponent(id)}`) // accepts a slug or an id
      .then(({ data }) => {
        if (!active) return;
        setBlog(data);
        // View counting is best-effort and must never affect the page.
        if (data._id) {
          api.post(`/blogs/${data._id}/views`).catch(() => {});
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 404) {
          setBlog(null);
        } else if (!saved) {
          toast.error("Failed to load this post");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container page max-w-3xl">
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-32 rounded bg-stone-200 dark:bg-dark-700" />
          <div className="h-9 w-3/4 rounded bg-stone-200 dark:bg-dark-700" />
          <div className="h-3 w-full rounded bg-stone-200 dark:bg-dark-700" />
          <div className="h-3 w-5/6 rounded bg-stone-200 dark:bg-dark-700" />
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="container page max-w-3xl">
        <h1 className="page-title">Post not found</h1>
        <p className="page-lead">
          It may have been unpublished or the link is incorrect.
        </p>
        <Link to="/blog" className="btn-primary mt-8">
          All posts
        </Link>
      </div>
    );
  }

  const coverImage = blog.coverImage || blog.image;
  const meta = [
    blog.author?.name || ownerName,
    formatFullDate(blog.createdAt),
    blog.readTime ? `${blog.readTime} min read` : null,
  ].filter(Boolean);

  return (
    <article className="container page max-w-3xl">
      <Link to="/blog" className="link-quiet text-sm">
        <FiArrowLeft size={14} />
        All posts
      </Link>

      <header className="mt-8">
        <p className="font-mono text-[13px] text-zinc-500 dark:text-dark-400">
          {meta.join(" · ")}
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-balance md:text-[2.6rem]">
          {blog.title}
        </h1>
        {blog.excerpt && (
          <p className="mt-5 text-lg leading-relaxed text-zinc-600 dark:text-dark-300">
            {blog.excerpt}
          </p>
        )}
      </header>

      {coverImage && (
        <img
          src={coverImage}
          alt=""
          className="mt-10 w-full rounded-xl border border-stone-200 dark:border-dark-700"
        />
      )}

      <div className="content-display mt-10 text-[17px] leading-[1.85] text-zinc-800 dark:text-dark-100">
        {blog.content}
      </div>

      {blog.tags?.length > 0 && (
        <p className="mt-12 border-t border-stone-200 pt-6 font-mono text-[13px] text-zinc-500 dark:border-dark-700 dark:text-dark-400">
          {blog.tags.join(" · ")}
        </p>
      )}
    </article>
  );
};

export default BlogDetail;
