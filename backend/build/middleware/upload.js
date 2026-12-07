import { randomUUID } from "crypto";
import { mkdirSync } from "fs";
import { extname, resolve } from "path";
import multer from "multer";
export const uploadsDirectory = resolve(process.cwd(), "private_uploads");
mkdirSync(uploadsDirectory, { recursive: true });
const allowedTypes = new Set(["image/jpeg", "image/png", "application/pdf"]);
export const upload = multer({ storage: multer.diskStorage({ destination: uploadsDirectory, filename: (_request, file, callback) => callback(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`) }), limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: (_request, file, callback) => callback(null, allowedTypes.has(file.mimetype)) });
//# sourceMappingURL=upload.js.map