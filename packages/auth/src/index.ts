import { reactStartCookies } from 'better-auth/react-start';
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { db } from "@dzrender/db";
import * as schema from "@dzrender/db/schema/auth";
import { ac, admin as adminRole, user } from "./roles";

function getRequiredEnv(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(`${name} environment variable is required`);
	}
	return value;
}

export const auth = betterAuth({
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
	user: {
		additionalFields: {
			role: {
				type: ["user", "admin"],
				defaultValue: "user"
			}
		}
	},
	plugins: [
		reactStartCookies(),
		admin({
			ac: ac,

			roles: {
				adminRole,
				user
			}
		})
	]
});


