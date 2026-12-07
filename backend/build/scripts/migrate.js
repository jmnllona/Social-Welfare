import "dotenv/config";
import { readFileSync, readdirSync } from "fs";
import { join } from "path";
import db from "../db.js";
const migrationsPath = join(process.cwd(), "database", "migrations");
await db.query("CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())");
const applied = new Set((await db.query("SELECT name FROM schema_migrations")).rows.map((row) => row.name));
for (const filename of readdirSync(migrationsPath).filter((name) => name.endsWith(".sql")).sort()) {
    if (applied.has(filename))
        continue;
    const client = await db.connect();
    try {
        await client.query("BEGIN");
        await client.query(readFileSync(join(migrationsPath, filename), "utf8"));
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [filename]);
        await client.query("COMMIT");
        console.log(`Applied ${filename}`);
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
}
await db.end();
//# sourceMappingURL=migrate.js.map