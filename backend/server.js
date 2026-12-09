import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB, { ensureDB } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { rebuildFrontendOnChange } from "./middleware/rebuildFrontend.js";

// Import routes
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import skillRoutes from "./routes/skillRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import experienceRoutes from "./routes/experienceRoutes.js";
import codingProfileRoutes from "./routes/codingProfileRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";
import homeRoutes from "./routes/homeRoutes.js";

// Load env vars
dotenv.config();

// Start connecting right away so a cold start overlaps the connection with
// request routing. Failures are handled per request by ensureDB.
connectDB().catch(() => {});

const app = express();

// Vercel sits in front of the app; trust its forwarded client IP so rate
// limiting applies per visitor rather than per proxy.
app.set("trust proxy", 1);
app.disable("x-powered-by");

const defaultAllowedOrigins = [
  "http://localhost:3001",
  "http://127.0.0.1:3001",
  "https://naitik-shah-portfolio.vercel.app",
];

const configuredAllowedOrigins = process.env.CLIENT_ORIGINS
  ? process.env.CLIENT_ORIGINS.split(",").map((origin) => origin.trim())
  : [];

const allowedOrigins = new Set([
  ...defaultAllowedOrigins,
  ...configuredAllowedOrigins,
]);

// Middleware
app.use(
  cors({
    // Unknown origins get no CORS headers (the browser blocks them) instead
    // of an error that would surface as a 500.
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.has(origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "Portfolio API is running...",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      projects: "/api/projects",
      skills: "/api/skills",
      blogs: "/api/blogs",
      contacts: "/api/contacts",
      experiences: "/api/experiences",
      codingProfiles: "/api/coding-profiles",
      upload: "/api/upload",
      newsletter: "/api/newsletter",
      health: "/api/health",
    },
  });
});

// Health check for uptime monitoring. It also checks the database, so a
// monitor pinging it every few minutes keeps the function and its database
// connection warm, and alerts you when either is down.
app.get("/api/health", async (req, res) => {
  let database = "connected";

  try {
    const connection = await connectDB();
    await connection.db.command({ ping: 1 });
  } catch (error) {
    database = "unavailable";
  }

  res
    .status(database === "connected" ? 200 : 503)
    .set("Cache-Control", "no-store")
    .json({
      status: database === "connected" ? "OK" : "DEGRADED",
      database,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
});

// Everything below needs the database.
app.use("/api", ensureDB);
app.use(rebuildFrontendOnChange);

app.use("/api/homepage", homeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/coding-profiles", codingProfileRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/newsletter", newsletterRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// On Vercel the exported app handles requests; locally we listen on a port.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5002;

  app.listen(PORT, () => {
    console.log(
      `🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`
    );
  });
}

export default app;
