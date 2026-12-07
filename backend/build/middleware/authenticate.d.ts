import type { NextFunction, Request, Response } from "express";
import type { Role } from "../modules/auth/auth.types.js";
export declare function authenticate(request: Request, response: Response, next: NextFunction): void | Response<any, Record<string, any>>;
export declare function authorize(...allowedRoles: Role[]): (request: Request, response: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
//# sourceMappingURL=authenticate.d.ts.map