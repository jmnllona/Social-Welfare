import "dotenv/config";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import config from "./config/env.js";
import authRoutes from "./modules/auth/auth.routes.js";
import donationRoutes from "./modules/donations/donations.routes.js";
import helpedRoutes from "./modules/donations/helped.routes.js"; 
import requestRoutes from "./modules/requests/requests.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";

const app = express();
const allowedOrigins = config.CLIENT_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 250, standardHeaders: "draft-8", legacyHeaders: false }));
app.get("/api/health", (_request, response) => response.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/helped", helpedRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/admin", adminRoutes);
app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
      if (error instanceof Error && error.name === "ZodError")
            return response
                  .status(400)
                  .json({ message: "Invalid request data.", issues: (error as Error & { issues?: unknown }).issues });
      if (error instanceof Error && error.name === "MulterError")
            return response.status(400).json({ message: error.message });
      console.error(error);
      return response.status(500).json({ message: "Something went wrong." });
});
app.listen(config.PORT, () => console.log(`E-Tulong API listening on http://localhost:${config.PORT}`));
