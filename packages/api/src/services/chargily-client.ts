import { ChargilyClient } from "@chargily/chargily-pay";
import { getChargilyApiKey, getServerEnv } from "@dzrender/config";

const env = getServerEnv();

export const chargilyClient = new ChargilyClient({
    api_key: getChargilyApiKey(),
    mode: env.CHARGILY_MODE
});