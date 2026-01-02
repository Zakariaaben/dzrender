import pino, { type Logger, type LoggerOptions } from "pino"

const isDev = process.env.NODE_ENV !== "production"

const baseOptions: LoggerOptions = {
    level: process.env.LOG_LEVEL ?? (isDev ? "debug" : "info"),
    ...(isDev && {
        transport: {
            target: "pino-pretty",
            options: {
                colorize: true,
                translateTime: "HH:MM:ss.l",
                ignore: "pid,hostname",
            },
        },
    }),
    base: {
        env: process.env.NODE_ENV ?? "development",
    },
    timestamp: isDev
        ? undefined
        : () => `,"timestamp":"${new Date().toISOString()}"`,
    redact: {
        paths: [
            "password",
            "token",
            "apiKey",
            "secret",
            "authorization",
            "cookie",
            "*.password",
            "*.token",
            "*.apiKey",
            "*.secret",
        ],
        censor: "[REDACTED]",
    },
}

export const logger = pino(baseOptions)

/**
 * @example
 * const log = createLogger("generations")
 * log.info({ userId, generationId }, "Generation started")
 */
export function createLogger(module: string, bindings?: Record<string, unknown>): Logger {
    return logger.child({ module, ...bindings })
}

/**
 * @example
 * const reqLog = createRequestLogger("req-123", "generations")
 * reqLog.info("Processing generation request")
 */
export function createRequestLogger(
    requestId: string,
    module: string,
    bindings?: Record<string, unknown>
): Logger {
    return logger.child({ requestId, module, ...bindings })
}

/**
 * @example
 * const opLog = createOperationLogger("generation", generationId, { userId })
 * opLog.info("Starting generation")
 * opLog.info({ resultUrl }, "Generation complete")
 */
export function createOperationLogger(
    operation: string,
    operationId: string,
    bindings?: Record<string, unknown>
): Logger {
    return logger.child({
        operation,
        operationId,
        ...bindings,
    })
}

export type { Logger, LoggerOptions } from "pino"
export { pino }
