import { ChargilyClient } from "@chargily/chargily-pay";
import { getChargilyApiKey, getServerEnv } from "@dzrender/config";
import { createLogger } from "@dzrender/logger";

const log = createLogger("chargily");
const env = getServerEnv();

log.info({ mode: env.CHARGILY_MODE }, "Chargily client initialized");

export const chargilyClient = new ChargilyClient({
    api_key: getChargilyApiKey(),
    mode: env.CHARGILY_MODE
});
