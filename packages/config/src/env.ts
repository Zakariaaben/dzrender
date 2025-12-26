import { z } from "zod"

const serverEnvSchema = z.object({
    DATABASE_URL: z.string().min(1),
    
    BETTER_AUTH_SECRET: z.string().min(1),
    BETTER_AUTH_URL: z.string().url(),
    CORS_ORIGIN: z.string().url(),
    
    GOOGLE_CLIENT_ID: z.string().min(1),
    GOOGLE_CLIENT_SECRET: z.string().min(1),
    
    CHARGILY_MODE: z.enum(["live", "test"]).default("test"),
    CHARGILY_API_KEY_LIVE: z.string().optional(),
    CHARGILY_API_KEY_TEST: z.string().optional(),
    
    APP_URL: z.string().url(),
    
    GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
    UPLOADTHING_TOKEN: z.string().optional(),
    
    CRON_SECRET: z.string().optional(),
    
    TELEGRAM_BOT_TOKEN: z.string().optional(),
    TELEGRAM_GROUP_ID: z.string().optional(),
}).refine(
    (data) => {
        if (data.CHARGILY_MODE === "live") {
            return !!data.CHARGILY_API_KEY_LIVE
        }
        return !!data.CHARGILY_API_KEY_TEST
    },
    {
        message: "CHARGILY_API_KEY_LIVE is required when CHARGILY_MODE is 'live', CHARGILY_API_KEY_TEST is required when mode is 'test'",
    }
)

export type ServerEnv = z.infer<typeof serverEnvSchema>

let _env: ServerEnv | null = null

export function getServerEnv(): ServerEnv {
    if (_env) return _env
    
    const result = serverEnvSchema.safeParse(process.env)
    
    if (!result.success) {
        const formatted = result.error.format()
        const missing = Object.entries(formatted)
            .filter(([key, value]) => key !== "_errors" && value && typeof value === "object" && "_errors" in value)
            .map(([key, value]) => `  - ${key}: ${(value as { _errors: string[] })._errors.join(", ")}`)
            .join("\n")
        
        throw new Error(`❌ Invalid environment variables:\n${missing}`)
    }
    
    _env = result.data
    return _env
}

export function getChargilyApiKey(): string {
    const env = getServerEnv()
    const key = env.CHARGILY_MODE === "live" 
        ? env.CHARGILY_API_KEY_LIVE 
        : env.CHARGILY_API_KEY_TEST
    
    if (!key) {
        throw new Error(`CHARGILY_API_KEY_${env.CHARGILY_MODE.toUpperCase()} is required`)
    }
    
    return key
}
