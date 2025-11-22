import { ChargilyClient } from "@chargily/chargily-pay";


const mode = process.env.CHARGILY_MODE === "live" ? "live" : "test";

export const chargilyClient = new ChargilyClient({
    api_key: mode === "live" ? process.env.CHARGILY_API_KEY_LIVE || "" : process.env.CHARGILY_API_KEY_TEST || "",
    mode: mode
});