import "dotenv/config";
import { z } from "zod";
const config = z.object({
    PORT: z.coerce.number().default(4000),
    CLIENT_ORIGIN: z.string().default("http://localhost:5173,http://localhost:5174,http://localhost:5175"),
    JWT_SECRET: z.string().min(24).default("replace-this-development-secret-before-production"),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
}).parse(process.env);
export default config;
//# sourceMappingURL=env.js.map