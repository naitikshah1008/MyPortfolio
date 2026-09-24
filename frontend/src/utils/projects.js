import api from "./api";
import { getCachedHomepageData } from "./homepage";

const PROJECTS_CACHE_KEY = "projects-data-v1";
let projectsPromise;
const projectDetails = new Map();
const detailRequests = new Map();
const DETAIL_TTL = 60_000;

const preloadProjectImages = (projects) => {
  projects.slice(0, 6).forEach((project) => {
    if (!project.image) return;

    const image = new Image();
    image.src = project.image;
  });
};

export const getCachedProjects = () => {
  try {
    const cached = localStorage.getItem(PROJECTS_CACHE_KEY);
    const data = cached ? JSON.parse(cached) : [];
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
};

export const loadProjects = async () => {
  if (!projectsPromise) {
    projectsPromise = api
      .get("/projects", { params: { summary: true } })
      .then(({ data }) => {
        try {
          localStorage.setItem(PROJECTS_CACHE_KEY, JSON.stringify(data));
        } catch {
          // Cache writes are optional when storage is full or unavailable.
        }
        preloadProjectImages(data);
        return data;
      })
      .catch((error) => {
        projectsPromise = null;
        throw error;
      });
  }

  return projectsPromise;
};

export const prefetchProjects = () => loadProjects().catch(() => {});

export const getCachedProject = (id) =>
  projectDetails.get(id)?.data ||
  getCachedProjects().find((project) => project._id === id) ||
  getCachedHomepageData()?.featuredProjects?.find((project) => project._id === id) ||
  null;

export const loadProject = (id) => {
  const cached = projectDetails.get(id);
  if (cached && Date.now() - cached.fetchedAt < DETAIL_TTL) {
    return Promise.resolve(cached.data);
  }
  if (!detailRequests.has(id)) {
    const request = api.get(`/projects/${encodeURIComponent(id)}`).then(({ data }) => {
      // A dashboard save may have invalidated this in-flight request.
      if (detailRequests.get(id) === request) {
        projectDetails.set(id, { data, fetchedAt: Date.now() });
      }
      return data;
    });
    detailRequests.set(id, request);
    const clear = () => {
      if (detailRequests.get(id) === request) detailRequests.delete(id);
    };
    request.then(clear, clear);
  }
  return detailRequests.get(id);
};

export const prefetchProject = (id) => loadProject(id).catch(() => {});

export const invalidateProjectsCache = () => {
  projectsPromise = null;
  projectDetails.clear();
  detailRequests.clear();
  localStorage.removeItem(PROJECTS_CACHE_KEY);
};
