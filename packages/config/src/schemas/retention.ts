import { z } from "zod"

export const retentionConfigSchema = z.object({
    /** Number of days before generations/projects are automatically deleted */
    retentionDays: z.number().min(1),
    /** Warning message shown in tooltip */
    warningMessage: z.string(),
    /** Short label for the badge */
    badgeLabel: z.string(),
})

export type RetentionConfig = z.infer<typeof retentionConfigSchema>
