import { randomUUID } from "crypto";
import { Router } from "express";
import { z } from "zod";
import db from "../../db.js";
import { authenticate, authorize } from "../../middleware/authenticate.js";
import { upload } from "../../middleware/upload.js";
const router = Router();
const schema = z.object({ type: z.enum(["FOOD", "CLOTHES", "SCHOOL_SUPPLIES", "FINANCIAL"]), reason: z.string().trim().min(20).max(2000) });
router.post("/", authenticate, authorize("BENEFICIARY"), upload.single("document"), async (request, response, next) => { try {
    const input = schema.parse(request.body);
    if (!request.file)
        return response.status(400).json({ message: "A supporting document is required." });
    const result = await db.query("INSERT INTO assistance_requests (id, beneficiary_id, type, reason, document_file) VALUES ($1,$2,$3,$4,$5) RETURNING *", [randomUUID(), request.user.id, input.type, input.reason, request.file.filename]);
    return response.status(201).json({ request: result.rows[0] });
}
catch (error) {
    return next(error);
} });
router.get("/mine", authenticate, authorize("BENEFICIARY"), async (request, response, next) => { try {
    const result = await db.query("SELECT * FROM assistance_requests WHERE beneficiary_id=$1 ORDER BY created_at DESC", [request.user.id]);
    return response.json({ requests: result.rows });
}
catch (error) {
    return next(error);
} });
export default router;
//# sourceMappingURL=requests.routes.js.map