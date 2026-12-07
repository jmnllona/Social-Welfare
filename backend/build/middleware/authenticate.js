import jwt from "jsonwebtoken";
import config from "../config/env.js";
export function authenticate(request, response, next) {
    const token = request.header("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token)
        return response.status(401).json({ message: "Authentication is required." });
    try {
        request.user = jwt.verify(token, config.JWT_SECRET);
        return next();
    }
    catch {
        return response.status(401).json({ message: "Your session is invalid or has expired." });
    }
}
export function authorize(...allowedRoles) {
    return (request, response, next) => {
        if (!request.user || !allowedRoles.includes(request.user.role))
            return response.status(403).json({ message: "You do not have access to this resource." });
        return next();
    };
}
//# sourceMappingURL=authenticate.js.map