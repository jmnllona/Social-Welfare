import { randomUUID } from "crypto";
import argon2 from "argon2";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import config from "../../config/env.js";
import db from "../../db.js";
import { authenticate } from "../../middleware/authenticate.js";
import type { Role } from "./auth.types.js";

const router = Router();
const registerSchema = z
      .object({
            name: z.string().trim().min(2).max(120),
            email: z
                  .string()
                  .email()
                  .max(254)
                  .transform((email) => email.toLowerCase()),
            password: z.string().min(8).max(128),
            contactNumber: z.string().trim().min(5).max(30),
            address: z.string().trim().max(500).optional(),
            role: z.enum(["DONOR", "BENEFICIARY"]),
            consent: z.literal(true),
      })
      .refine((data) => data.role !== "BENEFICIARY" || Boolean(data.address), {
            message: "Address is required for beneficiaries.",
            path: ["address"],
      });
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const createToken = (user: { id: string; name: string; role: Role }) =>
      jwt.sign(user, config.JWT_SECRET, { expiresIn: "7d" });
router.post("/register", async (request, response, next) => {
      try {
            const input = registerSchema.parse(request.body);
            const existing = await db.query("SELECT 1 FROM users WHERE email = $1", [input.email]);
            if (existing.rowCount)
                  return response.status(409).json({ message: "An account with this email already exists." });
            const user = { id: randomUUID(), name: input.name, email: input.email, role: input.role };
            const passwordHash = await argon2.hash(input.password);
            await db.query(
                  "INSERT INTO users (id, username, name, email, password_hash, role, contact_number, address) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
                  [
                        user.id,
                        `user_${user.id.replaceAll("-", "").slice(0, 20)}`,
                        user.name,
                        user.email,
                        passwordHash,
                        user.role,
                        input.contactNumber,
                        input.address ?? null,
                  ],
            );
            return response.status(201).json({ user, token: createToken(user) });
      } catch (error) {
            return next(error);
      }
});
router.post("/login", async (request, response, next) => {
      try {
            const input = loginSchema.parse(request.body);
            const result = await db.query<{
                  id: string;
                  name: string | null;
                  username: string;
                  email: string;
                  role: Role;
                  password_hash: string;
            }>("SELECT id, name, username, email, role, password_hash FROM users WHERE email = $1", [
                  input.email.toLowerCase(),
            ]);
            const user = result.rows[0];
            if (!user || !(await argon2.verify(user.password_hash, input.password)))
                  return response.status(401).json({ message: "Invalid email or password." });
            const identity = { id: user.id, name: user.name ?? user.username, email: user.email, role: user.role };
            return response.json({ user: identity, token: createToken(identity) });
      } catch (error) {
            return next(error);
      }
});
router.get("/me", authenticate, (request, response) => response.json({ user: request.user }));
export default router;
