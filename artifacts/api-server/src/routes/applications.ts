import { Router, type IRouter } from "express";
import { db, applicationsTable } from "@workspace/db";
import {
  SubmitApplicationBody,
  ListApplicationsQueryParams,
  GetApplicationParams,
  DeleteApplicationParams,
} from "@workspace/api-zod";
import { eq, ilike, or, desc, count, sql } from "drizzle-orm";

const router: IRouter = Router();

// Submit a credit application (public)
router.post("/applications", async (req, res): Promise<void> => {
  const parsed = SubmitApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [application] = await db
    .insert(applicationsTable)
    .values(parsed.data)
    .returning();

  req.log.info({ id: application.id }, "Application submitted");
  res.status(201).json(application);
});

// List applications with optional search (admin-only in practice, enforced at route level via middleware)
router.get("/applications", async (req, res): Promise<void> => {
  const params = ListApplicationsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { search, page = 1, limit = 50 } = params.data;
  const offset = (page - 1) * limit;

  const baseWhere = search
    ? or(
        ilike(applicationsTable.fullName, `%${search}%`),
        ilike(applicationsTable.cedula, `%${search}%`),
      )
    : undefined;

  const [applications, totalResult] = await Promise.all([
    db
      .select()
      .from(applicationsTable)
      .where(baseWhere)
      .orderBy(desc(applicationsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: count() })
      .from(applicationsTable)
      .where(baseWhere),
  ]);

  res.json({ applications, total: totalResult[0]?.count ?? 0 });
});

// Get application stats (admin-only)
router.get("/applications/stats", async (req, res): Promise<void> => {
  const [totalResult, creditResult, debitResult, amountResult] =
    await Promise.all([
      db.select({ count: count() }).from(applicationsTable),
      db
        .select({ count: count() })
        .from(applicationsTable)
        .where(eq(applicationsTable.flowType, "credit")),
      db
        .select({ count: count() })
        .from(applicationsTable)
        .where(eq(applicationsTable.flowType, "debit")),
      db
        .select({ total: sql<number>`coalesce(sum(monto_solicitado), 0)` })
        .from(applicationsTable),
    ]);

  res.json({
    total: totalResult[0]?.count ?? 0,
    creditFlow: creditResult[0]?.count ?? 0,
    debitFlow: debitResult[0]?.count ?? 0,
    totalAmountRequested: amountResult[0]?.total ?? 0,
  });
});

// Get a single application (admin-only)
router.get("/applications/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetApplicationParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [application] = await db
    .select()
    .from(applicationsTable)
    .where(eq(applicationsTable.id, params.data.id));

  if (!application) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  res.json(application);
});

// Delete an application (admin-only)
router.delete("/applications/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteApplicationParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(applicationsTable)
    .where(eq(applicationsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  req.log.info({ id: params.data.id }, "Application deleted");
  res.json({ success: true });
});

export default router;
