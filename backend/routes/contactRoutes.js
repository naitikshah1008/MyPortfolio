import express from "express";
import {
  getContacts,
  getContactById,
  createContact,
  updateContactStatus,
  deleteContact,
} from "../controllers/contactController.js";
import { protect, admin } from "../middleware/auth.js";
import { body } from "express-validator";
import { contactLimiter } from "../middleware/rateLimit.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = express.Router();

router.param("id", validateObjectId);

// @route   GET /api/contacts
// @desc    Get all contacts
// @access  Private/Admin
router.get("/", protect, admin, getContacts);

// @route   GET /api/contacts/:id
// @desc    Get single contact
// @access  Private/Admin
router.get("/:id", protect, admin, getContactById);

// @route   POST /api/contacts
// @desc    Create a contact message
// @access  Public
router.post(
  "/",
  contactLimiter,
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ max: 100 })
      .withMessage("Name is too long"),
    body("email").trim().isEmail().withMessage("Please enter a valid email"),
    body("subject")
      .trim()
      .notEmpty()
      .withMessage("Subject is required")
      .isLength({ max: 200 })
      .withMessage("Subject is too long"),
    body("message")
      .trim()
      .notEmpty()
      .withMessage("Message is required")
      .isLength({ max: 5000 })
      .withMessage("Message is too long"),
  ],
  createContact
);

// @route   PUT /api/contacts/:id/status
// @desc    Update contact status
// @access  Private/Admin
router.put("/:id/status", protect, admin, updateContactStatus);

// @route   DELETE /api/contacts/:id
// @desc    Delete a contact
// @access  Private/Admin
router.delete("/:id", protect, admin, deleteContact);

export default router;
