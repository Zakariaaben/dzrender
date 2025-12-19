/**
 * @procapture/server-hub - Database Reset Script
 *
 * This script completely resets the database by:
 * 1. Dropping all tables in the public schema
 * 2. Dropping all custom types (ENUMs, etc.)
 * 3. Dropping the drizzle migrations schema
 *
 * Usage:
 *   bun run ./src/scripts/reset-db.ts [options]
 *
 * Options:
 *   --dry, --dry-run  Perform a dry run (show what would happen without making changes)
 *   --help, -h        Show help text
 */

import { sql } from "drizzle-orm";
import { db } from "../index";
import { tryCatch } from "@dzrender/common";

// ============================================================================
// Utility Functions
// ============================================================================


function log(message: string): void {
    console.log(`[RESET] ${message}`);
}

function logSuccess(message: string): void {
    console.log(`[RESET] ✓ ${message}`);
}

function logError(message: string): void {
    console.error(`[RESET] ✗ ${message}`);
}

// ============================================================================
// Database Operations
// ============================================================================

interface TableRow { tablename: string }
interface TypeRow { typname: string }

/**
 * Drops all tables, custom types, and schemas from the database
 */
async function dropAllTables(isDryRun = false): Promise<void> {
    const dryPrefix = isDryRun ? "[DRY RUN] " : "";

    // Get all tables in the public schema
    const publicResult = await db.execute(sql`
        SELECT tablename FROM pg_tables
        WHERE schemaname = 'public'
    `);

    const publicTables = (publicResult.rows as unknown as TableRow[]).map(row => row.tablename);
    log(`Found ${publicTables.length} tables in public schema: ${publicTables.join(", ") || "none"}`);

    // Get all tables in the drizzle schema
    const drizzleResult = await db.execute(sql`
        SELECT tablename FROM pg_tables
        WHERE schemaname = 'drizzle'
    `);

    const drizzleTables = (drizzleResult.rows as unknown as TableRow[]).map(row => row.tablename);
    log(`Found ${drizzleTables.length} tables in drizzle schema: ${drizzleTables.join(", ") || "none"}`);

    // Get all custom types (ENUMs, etc.) in the public schema
    const typesResult = await db.execute(sql`
        SELECT typname FROM pg_type
        JOIN pg_namespace ON pg_type.typnamespace = pg_namespace.oid
        WHERE pg_namespace.nspname = 'public' AND pg_type.typtype = 'e'
    `);

    const customTypes = (typesResult.rows as unknown as TypeRow[]).map(row => row.typname);
    log(`Found ${customTypes.length} custom types: ${customTypes.join(", ") || "none"}`);

    if (isDryRun) {
        // Log what would be dropped
        for (const table of publicTables) {
            log(`${dryPrefix}Would drop table: public."${table}"`);
        }
        for (const table of drizzleTables) {
            log(`${dryPrefix}Would drop table: drizzle."${table}"`);
        }
        for (const typeName of customTypes) {
            log(`${dryPrefix}Would drop type: "${typeName}"`);
        }
        log(`${dryPrefix}Would drop schema: drizzle`);
    } else {
        // Drop tables in public schema
        for (const table of publicTables) {
            const [error] = await tryCatch(
                db.execute(sql.raw(`DROP TABLE IF EXISTS "public"."${table}" CASCADE;`))
            );
            if (error) {
                logError(`Error dropping table ${table}: ${error}`);
            } else {
                logSuccess(`Dropped table: public."${table}"`);
            }
        }

        // Drop tables in drizzle schema
        for (const table of drizzleTables) {
            const [error] = await tryCatch(
                db.execute(sql.raw(`DROP TABLE IF EXISTS "drizzle"."${table}" CASCADE;`))
            );
            if (error) {
                logError(`Error dropping drizzle table ${table}: ${error}`);
            } else {
                logSuccess(`Dropped table: drizzle."${table}"`);
            }
        }

        // Drop custom types (ENUMs, etc.)
        for (const typeName of customTypes) {
            const [error] = await tryCatch(
                db.execute(sql.raw(`DROP TYPE IF EXISTS "${typeName}" CASCADE;`))
            );
            if (error) {
                logError(`Error dropping type ${typeName}: ${error}`);
            } else {
                logSuccess(`Dropped type: "${typeName}"`);
            }
        }

        // Drop the drizzle schema itself
        const [schemaError] = await tryCatch(
            db.execute(sql.raw(`DROP SCHEMA IF EXISTS "drizzle" CASCADE;`))
        );
        if (schemaError) {
            logError(`Error dropping drizzle schema: ${schemaError}`);
        } else {
            logSuccess(`Dropped schema: drizzle`);
        }
    }
}

// ============================================================================
// CLI
// ============================================================================

function showHelp(): void {
    console.log(`
Database Reset Script
---------------------
Usage: bun run ./src/scripts/reset-db.ts [options]

Options:
  --dry, --dry-run  Perform a dry run (show what would happen without making changes)
  --help, -h        Show this help text

Examples:
  bun run ./src/scripts/reset-db.ts            # Drop all tables and types
  bun run ./src/scripts/reset-db.ts --dry      # Dry run (preview changes)
`);
}

async function main(): Promise<void> {
    const args = process.argv.slice(2);

    // Check for help flag
    if (args.includes("--help") || args.includes("-h")) {
        showHelp();
        process.exit(0);
    }

    // Check for dry run flag
    const isDryRun = args.includes("--dry") || args.includes("--dry-run");

    console.log("=".repeat(60));
    console.log("  PROCAPTURE - Database Reset");
    console.log("=".repeat(60));
    console.log();

    if (isDryRun) {
        log("Running in DRY RUN mode - no changes will be made");
        console.log();
    }

    const [error] = await tryCatch(dropAllTables(isDryRun));
    
    if (error) {
        console.log();
        logError("Database reset failed!");
        console.error(error);
        process.exit(1);
    }

    console.log();
    console.log("=".repeat(60));
    if (isDryRun) {
        console.log("  Dry Run Complete!");
        console.log("  Run without --dry to apply changes.");
    } else {
        console.log("  Database Reset Complete!");
        console.log("  Run migrations to recreate tables: bun drizzle-kit push");
    }
    console.log("=".repeat(60));

    process.exit(0);
}

main();