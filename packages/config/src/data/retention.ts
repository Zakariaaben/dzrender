import { retentionConfigSchema, type RetentionConfig } from "../schemas/retention"

const RETENTION_CONFIG = {
    retentionDays: 7,
    warningMessage: "Vos générations et projets seront automatiquement supprimés après cette période. Veuillez les exporter avant.",
    badgeLabel: "jours restants",
} as const satisfies RetentionConfig

retentionConfigSchema.parse(RETENTION_CONFIG)

export { RETENTION_CONFIG }

export const getRetentionConfig = () => RETENTION_CONFIG

export const getRetentionDays = () => RETENTION_CONFIG.retentionDays

export const getRetentionWarningMessage = () => RETENTION_CONFIG.warningMessage

export const getRetentionBadgeLabel = () => RETENTION_CONFIG.badgeLabel
