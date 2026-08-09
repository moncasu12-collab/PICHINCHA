import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { randomBytes } from "crypto";
import { AdminLoginBody } from "@workspace/api-zod";

const router: IRouter = Router();

// Default admin credentials — override via env vars
const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin1234!";

// In-memory token store: token -> username
// This works alongside cookie sessions and is the primary auth mechanism
// to avoid cookie/proxy issues in the Replit environment.
const tokenStore = new Map<string, string>();

function generateToken(): string {
  return randomBytes(32).toString("hex");
}

/** Resolve admin username from Bearer token header or session cookie (fallback). */
function resolveAdminUsername(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice(7);
    return tokenStore.get(token);
  }
  return req.session.adminUsername;
}

/** Middleware that rejects unauthenticated requests with 401. */
function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (resolveAdminUsername(req)) {
    next();
  } else {
    res.status(401).json({ error: "No autenticado" });
  }
}

// Admin login
router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { username, password } = parsed.data;

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Credenciales incorrectas" });
    return;
  }

  // Generate a durable token (works regardless of cookie/proxy setup)
  const token = generateToken();
  tokenStore.set(token, username);

  // Also maintain session cookie as a fallback
  req.session.adminUsername = username;
  req.session.save((err) => {
    if (err) {
      req.log.warn({ err }, "Session save failed — token auth still works");
    }
    req.log.info({ username }, "Admin logged in");
    // Return token so the frontend can store it in localStorage
    res.json({ success: true, username, token });
  });
});

// Admin logout
router.post("/admin/logout", async (req, res): Promise<void> => {
  // Revoke Bearer token if present
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    tokenStore.delete(auth.slice(7));
  }
  req.session.destroy((err) => {
    if (err) {
      req.log.error({ err }, "Session destroy error");
    }
  });
  res.json({ success: true });
});

// Get current admin session
router.get("/admin/me", requireAdmin, async (req, res): Promise<void> => {
  const username = resolveAdminUsername(req)!;
  res.json({ username, success: true });
});

export default router;
