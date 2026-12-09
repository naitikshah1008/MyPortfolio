// After an admin change to public content, ask Vercel to rebuild the frontend
// so its built-in content snapshot stays current. Set FRONTEND_DEPLOY_HOOK_URL
// to the frontend project's Deploy Hook URL; without it this does nothing.

const HOOK_TIMEOUT_MS = 3000;

const isContentWrite = (req) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return false;

  const path = req.originalUrl.split("?")[0].replace(/\/+$/, "");

  // Public writes that don't change content.
  if (/^\/api\/blogs\/[^/]+\/views$/.test(path)) return false;

  if (path.startsWith("/api/auth")) return path === "/api/auth/profile";
  if (path.startsWith("/api/upload")) {
    return /^\/api\/upload\/(resume|profile-image)$/.test(path);
  }

  return /^\/api\/(projects|skills|experiences|blogs)(\/|$)/.test(path);
};

const triggerFrontendRebuild = async () => {
  const hookUrl = process.env.FRONTEND_DEPLOY_HOOK_URL;
  if (!hookUrl) return;

  try {
    const response = await fetch(hookUrl, {
      method: "POST",
      signal: AbortSignal.timeout(HOOK_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(`Frontend rebuild hook responded ${response.status}`);
    }
  } catch (error) {
    console.error("Frontend rebuild hook failed:", error.message);
  }
};

export const rebuildFrontendOnChange = (req, res, next) => {
  if (!process.env.FRONTEND_DEPLOY_HOOK_URL || !isContentWrite(req)) {
    return next();
  }

  // Fire the hook before the response is sent: serverless functions may be
  // frozen right after responding, which would drop a background request.
  const sendJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 400) return sendJson(body);
    triggerFrontendRebuild().finally(() => sendJson(body));
    return res;
  };

  next();
};
