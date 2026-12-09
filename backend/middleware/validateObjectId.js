import mongoose from "mongoose";

// Use with router.param("id", validateObjectId): a malformed id returns a
// clean 404 instead of a Mongoose CastError surfacing as a 500.
export const validateObjectId = (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: "Not found" });
  }
  next();
};
