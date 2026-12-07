import { randomUUID } from "crypto";
import { existsSync } from "fs";
import { resolve, sep } from "path";
import { Router } from "express";
import { z } from "zod";
import db from "../../db.js";
import { authenticate, authorize } from "../../middleware/authenticate.js";
import { uploadsDirectory } from "../../middleware/upload.js";
const router = Router();
router.use(authenticate, authorize("ADMIN"));
router.get("/donations", async (_request, response, next) => { try {
    const result = await db.query("SELECT d.*, u.name AS donor_name FROM donations d JOIN users u ON u.id=d.donor_id ORDER BY d.created_at DESC");
    return response.json({ donations: result.rows });
}
catch (error) {
    return next(error);
} });
router.patch("/donations/:id", async (request, response, next) => { try {
    const input = z.object({ status: z.enum(["RECEIVED", "REJECTED"]) }).parse(request.body);
    const result = await db.query("UPDATE donations SET status=$1 WHERE id=$2 RETURNING *", [input.status, request.params.id]);
    if (!result.rowCount)
        return response.status(404).json({ message: "Donation not found." });
    return response.json({ donation: result.rows[0] });
}
catch (error) {
    return next(error);
} });
router.get("/requests", async (_request, response, next) => { try {
    const result = await db.query("SELECT r.*, u.name AS beneficiary_name FROM assistance_requests r JOIN users u ON u.id=r.beneficiary_id ORDER BY r.created_at DESC");
    return response.json({ requests: result.rows });
}
catch (error) {
    return next(error);
} });
router.patch("/requests/:id", async (request, response, next) => { try {
    const input = z.object({ status: z.enum(["APPROVED", "REJECTED"]), remarks: z.string().max(1000).optional() }).parse(request.body);
    if (input.status === "REJECTED" && !input.remarks)
        return response.status(400).json({ message: "Remarks are required when rejecting a request." });
    const result = await db.query("UPDATE assistance_requests SET status=$1, admin_remarks=$2 WHERE id=$3 AND status='PENDING' RETURNING *", [input.status, input.remarks ?? null, request.params.id]);
    if (!result.rowCount)
        return response.status(404).json({ message: "Pending request not found." });
    return response.json({ request: result.rows[0] });
}
catch (error) {
    return next(error);
} });
router.post("/distributions", async (request, response, next) => { const client = await db.connect(); try {
    const input = z.object({ requestId: z.string().uuid(), donationId: z.string().uuid().optional(), amount: z.coerce.number().positive().optional(), quantity: z.coerce.number().int().positive().optional(), dateGiven: z.string().date() }).refine((data) => data.amount || data.quantity, { message: "Amount or quantity is required." }).parse(request.body);
    await client.query("BEGIN");
    const distribution = await client.query("INSERT INTO distributions (id,request_id,donation_id,amount,quantity,date_given) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *", [randomUUID(), input.requestId, input.donationId ?? null, input.amount ?? null, input.quantity ?? null, input.dateGiven]);
    const updated = await client.query("UPDATE assistance_requests SET status='COMPLETED' WHERE id=$1 AND status='APPROVED' RETURNING id", [input.requestId]);
    if (!updated.rowCount)
        throw new Error("Only approved requests can be distributed.");
    await client.query("COMMIT");
    return response.status(201).json({ distribution: distribution.rows[0] });
}
catch (error) {
    await client.query("ROLLBACK");
    return next(error);
}
finally {
    client.release();
} });
router.get("/summary", async (_request, response, next) => { try {
    const result = await db.query("SELECT (SELECT count(*) FROM donations)::int AS total_donations, (SELECT COALESCE(sum(amount),0) FROM donations WHERE status='RECEIVED' AND type='CASH') AS cash_received, (SELECT count(*) FROM assistance_requests WHERE status='PENDING')::int AS pending_requests, (SELECT count(*) FROM assistance_requests WHERE status='COMPLETED')::int AS families_helped");
    return response.json({ summary: result.rows[0] });
}
catch (error) {
    return next(error);
} });
router.get("/files/:name", (request, response) => { const filePath = resolve(uploadsDirectory, request.params.name); if (!filePath.startsWith(`${uploadsDirectory}${sep}`) || !existsSync(filePath))
    return response.status(404).json({ message: "File not found." }); return response.sendFile(filePath); });
export default router;
//# sourceMappingURL=admin.routes.js.map