import { drizzle } from "drizzle-orm/node-postgres";
import type { PgTransaction } from "drizzle-orm/pg-core";
import type { ExtractTablesWithRelations } from "drizzle-orm";

import * as schema from "./schema/index";

export { schema }

export { eq, sql, and, or, not, inArray, desc, asc, isNull, lt, gt, lte, gte } from "drizzle-orm";

export const db = drizzle(process.env.DATABASE_URL || "", {
    schema: schema,
});

export type DbClient = typeof db;

type Schema = typeof schema;
export type TxClient = PgTransaction<any, Schema, ExtractTablesWithRelations<Schema>>;
export type DbOrTx = DbClient | TxClient;
