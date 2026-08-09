import { Router, type IRouter } from "express";
import { AdminLoginBody } from "@workspace/api-zod";

const router: IRouter = Router();

// Default admin credentials — override via env vars
const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin1234!";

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

  req.session.adminUsername = username;
  req.log.info({ username }, "Admin logged in");
  res.json({ success: true, username });
});

// Admin logout
router.post("/admin/logout", async (req, res): Promise<void> => {
  req.session.destroy((err) => {
    if (err) {
      req.log.error({ err }, "Session destroy error");
    }
  });
  res.json({ success: true });
});

// Get current admin session
router.get("/admin/me", async (req, res): Promise<void> => {
  const username = req.session.adminUsername;
  if (!username) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }
  res.json({ username, success: true });
});

export default router;
