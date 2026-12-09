import api from "./api";
import {
  getSnapshotValue,
  readContent,
  removeContent,
  writeContent,
} from "./contentCache";

const BLOGS_CACHE_KEY = "blogs-data-v1";
let blogsPromise;

const preloadBlogImages = (blogs) => {
  blogs.slice(0, 6).forEach((blog) => {
    const imageUrl = blog.coverImage || blog.image;
    if (!imageUrl) return;

    const image = new Image();
    image.src = imageUrl;
  });
};

const publishedOnly = (data) =>
  Array.isArray(data) ? data.filter((blog) => blog.published !== false) : null;

export const getCachedBlogs = () =>
  readContent(BLOGS_CACHE_KEY, "blogs", publishedOnly) || [];

// Full post (with content) from the snapshot built into the site, by slug or id.
export const getSnapshotBlog = (slugOrId) =>
  publishedOnly(getSnapshotValue("blogs"))?.find(
    (blog) => blog.slug === slugOrId || blog._id === slugOrId
  ) || null;

export const loadBlogs = async () => {
  if (!blogsPromise) {
    blogsPromise = api
      .get("/blogs", { params: { summary: true } })
      .then(({ data }) => {
        const publishedBlogs = data.filter((blog) => blog.published);
        writeContent(BLOGS_CACHE_KEY, publishedBlogs);
        preloadBlogImages(publishedBlogs);
        return publishedBlogs;
      })
      .catch((error) => {
        blogsPromise = null;
        throw error;
      });
  }

  return blogsPromise;
};

export const prefetchBlogs = () => loadBlogs().catch(() => {});

export const invalidateBlogsCache = () => {
  blogsPromise = null;
  removeContent(BLOGS_CACHE_KEY);
};
