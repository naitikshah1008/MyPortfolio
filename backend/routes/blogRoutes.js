import express from "express";
import {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  incrementViews,
} from "../controllers/blogController.js";
import { protect, admin } from "../middleware/auth.js";
import { viewsLimiter } from "../middleware/rateLimit.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = express.Router();

router.param("id", validateObjectId);

// @route   GET /api/blogs
// @desc    Get all blogs
// @access  Public
router.get("/", getBlogs);

// @route   GET /api/blogs/admin/all
// @desc    Get all blogs including drafts
// @access  Private/Admin
router.get("/admin/all", protect, admin, getBlogs);

// @route   GET /api/blogs/:slug
// @desc    Get single blog by slug
// @access  Public
router.get("/:slug", getBlogBySlug);

// @route   POST /api/blogs/:id/views
// @desc    Increment blog views
// @access  Public
router.post("/:id/views", viewsLimiter, incrementViews);

// @route   POST /api/blogs
// @desc    Create a blog
// @access  Private/Admin
router.post("/", protect, admin, createBlog);

// @route   PUT /api/blogs/:id
// @desc    Update a blog
// @access  Private/Admin
router.put("/:id", protect, admin, updateBlog);

// @route   DELETE /api/blogs/:id
// @desc    Delete a blog
// @access  Private/Admin
router.delete("/:id", protect, admin, deleteBlog);

export default router;
