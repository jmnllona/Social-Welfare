import { randomUUID } from "crypto";
import { Router } from "express";
import { z } from "zod";
import db from "../../db.js";
import { authenticate, authorize } from "../../middleware/authenticate.js";

const router = Router();
const schema = z.object({
  peopleCount: z.coerce.number().int().positive().max(1000000),
  note: z.string().trim().max(300).optional(),
});

// Kahit sinong naka-login (donor/admin) ay pwedeng makakita ng total
router.get("/total", authenticate, async (_request, response, next) => {
  try {
    const result = await db.query("SELECT COALESCE(SUM(people_count), 0)::int AS total FROM helped_records");
    return response.json({ total: result.rows[0].total });
  } catch (error) {
    return next(error);
  }
});

// Admin lang: listahan + total
router.get("/", authenticate, authorize("ADMIN"), async (_request, response, next) => {
  try {
    const records = await db.query("SELECT * FROM helped_records ORDER BY created_at DESC");
    const total = await db.query("SELECT COALESCE(SUM(people_count), 0)::int AS total FROM helped_records");
    return response.json({ records: records.rows, total: total.rows[0].total });
  } catch (error) {
    return next(error);
  }
});

// Admin lang: magdagdag ng natulungan
router.post("/", authenticate, authorize("ADMIN"), async (request, response, next) => {
  try {
    const input = schema.parse(request.body);
    const inserted = await db.query(
      "INSERT INTO helped_records (id, people_count, note, created_by) VALUES ($1,$2,$3,$4) RETURNING *",
      [randomUUID(), input.peopleCount, input.note ?? null, request.user!.id],
    );
    const total = await db.query("SELECT COALESCE(SUM(people_count), 0)::int AS total FROM helped_records");
    return response.status(201).json({ record: inserted.rows[0], total: total.rows[0].total });
  } catch (error) {
    return next(error);
  }
});
router.get("/records", authenticate, async (_request, response, next) => {
  try {
    const result = await db.query(
      "SELECT id, people_count, note, created_at FROM helped_records ORDER BY created_at DESC",
    );
    return response.json({ records: result.rows });
  } catch (error) {
    return next(error);
  }
});

export default router;