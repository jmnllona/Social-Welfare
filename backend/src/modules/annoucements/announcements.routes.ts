import { Router } from "express";
import { z } from "zod";
import db from "../../db.js";
import { authenticate, authorize } from "../../middleware/authenticate.js";

const router = Router();

// Lahat ng naka-login (donor, beneficiary, admin) ay puwedeng makakita
router.get("/", authenticate, async (_request, response, next) => {
  try {
    const result = await db.query(
      `SELECT id, title, body, event_date AS "eventDate", created_at AS "createdAt"
         FROM announcements
        ORDER BY event_date DESC, created_at DESC
        LIMIT 20`,
    );
    return response.json({ announcements: result.rows });
  } catch (error) {
    return next(error);
  }
});

// Admin lang ang puwedeng mag-post
router.post("/", authenticate, authorize("ADMIN"), async (request, response, next) => {
  try {
    const input = z
      .object({
        title: z.string().trim().min(3).max(150),
        body: z.string().trim().max(1000).default(""),
        eventDate: z.string().date(),
      })
      .parse(request.body);

    const result = await db.query(
      `INSERT INTO announcements (title, body, event_date)
       VALUES ($1, $2, $3)
       RETURNING id, title, body, event_date AS "eventDate", created_at AS "createdAt"`,
      [input.title, input.body, input.eventDate],
    );
    return response.status(201).json({ announcement: result.rows[0] });
  } catch (error) {
    return next(error);
  }
});

// Admin lang ang puwedeng magbura
router.delete("/:id", authenticate, authorize("ADMIN"), async (request, response, next) => {
  try {
    const result = await db.query("DELETE FROM announcements WHERE id = $1", [request.params.id]);
    if (!result.rowCount) return response.status(404).json({ message: "Announcement not found." });
    return response.status(204).end();
  } catch (error) {
    return next(error);
  }
});

export default router;