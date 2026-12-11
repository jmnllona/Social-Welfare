import { randomUUID } from "crypto";
import { Router } from "express";
import { z } from "zod";
import db from "../../db.js";
import { authenticate, authorize } from "../../middleware/authenticate.js";
import { upload } from "../../middleware/upload.js";
const router = Router();
const schema = z.object({ type: z.enum(["CASH", "FOOD", "CLOTHES", "SCHOOL_SUPPLIES"]), amount: z.coerce.number().positive().optional(), itemName: z.string().trim().max(160).optional(), quantity: z.coerce.number().int().positive().optional() }).refine((data) => data.type === "CASH" ? Boolean(data.amount) : Boolean(data.itemName && data.quantity), { message: "Cash needs an amount; in-kind donations need item name and quantity." });
router.post("/", authenticate, authorize("DONOR"), upload.single("proof"), async (request, response, next) => { try {
    const input = schema.parse(request.body);
    if (input.type === "CASH" && !request.file)
        return response.status(400).json({ message: "Proof of payment is required for cash donations." });
    const result = await db.query("INSERT INTO donations (id, donor_id, type, amount, item_name, quantity, proof_file) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *", [randomUUID(), request.user.id, input.type, input.amount ?? null, input.itemName ?? null, input.quantity ?? null, request.file?.filename ?? null]);
    return response.status(201).json({ donation: result.rows[0] });
}
catch (error) {
    return next(error);
} });
router.get("/mine", authenticate, authorize("DONOR"), async (request, response, next) => { try {
    const result = await db.query("SELECT * FROM donations WHERE donor_id=$1 ORDER BY created_at DESC", [request.user.id]);
    return response.json({ donations: result.rows });
    
}
catch (error) {
    return next(error);
} });
router.get("/community", authenticate, authorize("DONOR"), async (request, response, next) => {
  try {
    const result = await db.query(
      `SELECT d.id, d.type, d.amount, d.quantity, d.item_name, d.status, d.created_at,
              u.name AS donor_name
       FROM donations d
       JOIN users u ON u.id = d.donor_id
       WHERE d.status = 'RECEIVED'
       ORDER BY d.created_at DESC`
    );
    return response.json({ donations: result.rows });
  } catch (error) {
    return next(error);
  }
});
export default router;
//# sourceMappingURL=donations.routes.js.map