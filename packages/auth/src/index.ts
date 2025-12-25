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
				defaultValue: "user",
			},
			credits: {
				type: "number",
				defaultValue: 0,
			},
			isStudent: {
				type: "boolean",
				defaultValue: false,
				fieldName: "is_student",
			},
			studentVerifiedAt: {
				type: "date",
				required: false,
				fieldName: "student_verified_at",
			},
			studentExpiresAt: {
				type: "date",
				required: false,
				fieldName: "student_expires_at",
			},
		},
	},
	rateLimit: {
		enabled: true,
		window: 60, // 60 seconds default window
		max: 100, // 100 requests per minute default
		storage: "memory",
		customRules: {
			// Stricter limits for auth endpoints to prevent brute force
			"/sign-in/*": {
				window: 60,
				max: 10, // 10 sign-in attempts per minute
			},
			"/sign-up/*": {
				window: 60,
				max: 5, // 5 sign-up attempts per minute
			},
			"/callback/*": {
				window: 60,
				max: 10, // 10 OAuth callbacks per minute
			},
		},
	},
	plugins: [
		reactStartCookies(),
		admin({
			ac: ac,

			roles: {
				admin: adminRole,
				user
			}
		})
	]
});


