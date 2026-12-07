import type { Role } from "../modules/auth/auth.types.js";

declare global { namespace Express { interface Request { user?: { id: string; role: Role; name: string; }; } } }
export {};
