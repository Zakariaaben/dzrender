import { reactStartCookies } from 'better-auth/react-start';
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { db } from "@dzrender/db";
import * as schema from "@dzrender/db/schema/auth";

function getRequiredEnv(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(`${name} environment variable is required`);
	}
	return value;
}

export const auth = betterAuth<BetterAuthOptions>({
	database: drizzleAdapter(db, {
		provider: "pg",
		schema: schema,
	}),
	trustedOrigins: [getRequiredEnv("CORS_ORIGIN")],
	emailAndPassword: {
		enabled: false,
	},
	socialProviders: {
		google: {
			enabled: true,
			clientId: getRequiredEnv("GOOGLE_CLIENT_ID"),
			clientSecret: getRequiredEnv("GOOGLE_CLIENT_SECRET"),
		}
	},
	plugins: [
		reactStartCookies(),
		admin()
	]
});
