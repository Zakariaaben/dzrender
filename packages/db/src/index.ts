import { drizzle } from "drizzle-orm/postgres-js";
import type { PgTransaction } from "drizzle-orm/pg-core";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import postgres from "postgres";

import * as schema from "./schema/index";

export { schema }

export { eq, sql, and, or, not, inArray, desc, asc, isNull, lt, gt, lte, gte } from "drizzle-orm";

const client = postgres(process.env.DATABASE_URL || "");

export const db = drizzle(client, {
    schema: schema,
});

export type DbClient = typeof db;

type Schema = typeof schema;
export type TxClient = PgTransaction<any, Schema, ExtractTablesWithRelations<Schema>>;
export type DbOrTx = DbClient | TxClient;
