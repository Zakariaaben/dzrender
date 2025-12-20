import { z } from "zod"

export const STUDENT_VERIFICATION_STATUSES = ["pending", "approved", "rejected"] as const
export type StudentVerificationStatus = typeof STUDENT_VERIFICATION_STATUSES[number]

export const studentVerificationStatusSchema = z.enum(STUDENT_VERIFICATION_STATUSES)

export const submitStudentVerificationInputSchema = z.object({
    firstName: z.string().min(1, "Prénom requis").max(100),
    lastName: z.string().min(1, "Nom requis").max(100),
    certificateUrl: z.string().url(),
    studentCardUrl: z.string().url(),
    university: z.string().min(1, "Université requise").max(255),
    fieldOfStudy: z.string().min(1, "Filière requise").max(255),
})

export type SubmitStudentVerificationInput = z.infer<typeof submitStudentVerificationInputSchema>

export const reviewStudentVerificationInputSchema = z.object({
    requestId: z.string().uuid(),
    action: z.enum(["approve", "reject"]),
    rejectionReason: z.string().min(1).max(500).optional(),
    canResubmit: z.boolean().optional(),
}).refine(
    (data) => data.action !== "reject" || Boolean(data.rejectionReason),
    { message: "Rejection reason is required when rejecting", path: ["rejectionReason"] }
)

export type ReviewStudentVerificationInput = z.infer<typeof reviewStudentVerificationInputSchema>

export const getStudentVerificationInputSchema = z.object({
    requestId: z.string().uuid(),
})

export type GetStudentVerificationInput = z.infer<typeof getStudentVerificationInputSchema>
