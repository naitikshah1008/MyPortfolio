export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  // Client errors raised by middleware: bad upload (multer), invalid JSON body.
  const isClientError =
    err.name === "MulterError" ||
    err.type === "entity.parse.failed" ||
    (err.status >= 400 && err.status < 500);

  const statusCode = isClientError
    ? err.status || 400
    : res.statusCode >= 400
      ? res.statusCode
      : 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    message:
      statusCode >= 500 && process.env.NODE_ENV === "production"
        ? "Server error"
        : err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};
