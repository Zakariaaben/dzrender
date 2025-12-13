import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "./schema/index";

export {
    schema
}

export { eq, sql, and, or, not, inArray, desc, asc, isNull } from "drizzle-orm";

export const db = drizzle(process.env.DATABASE_URL || "", {
    schema: schema,
});

