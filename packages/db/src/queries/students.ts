import { eq, desc } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"
import type { SubmitStudentVerificationInput } from "@dzrender/schemas"
import { getStudentValidityDays } from "@dzrender/config"

export const getLatestStudentVerificationByUserQuery = async (
    db: DbOrTx,
    userId: string
) => {
    return db.query.studentVerificationRequest.findFirst({
        where: eq(schema.studentVerificationRequest.userId, userId),
        orderBy: [desc(schema.studentVerificationRequest.createdAt)],
    })
}

export const getStudentVerificationByIdQuery = async (
    db: DbOrTx,
    requestId: string
) => {
    return db.query.studentVerificationRequest.findFirst({
        where: eq(schema.studentVerificationRequest.id, requestId),
        with: {
            user: {
                columns: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                },
            },
        },
    })
}

export const getPendingStudentVerificationsQuery = async (db: DbOrTx) => {
    return db.query.studentVerificationRequest.findMany({
        where: eq(schema.studentVerificationRequest.status, "pending"),
        with: {
            user: {
                columns: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                },
            },
        },
        orderBy: [desc(schema.studentVerificationRequest.createdAt)],
    })
}

export const getAllStudentVerificationsQuery = async (db: DbOrTx) => {
    return db.query.studentVerificationRequest.findMany({
        with: {
            user: {
                columns: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                },
            },
            reviewer: {
                columns: {
                    id: true,
                    name: true,
                },
            },
        },
        orderBy: [desc(schema.studentVerificationRequest.createdAt)],
    })
}

export const insertStudentVerificationQuery = async (
    db: DbOrTx,
    input: SubmitStudentVerificationInput & { userId: string }
) => {
    const [result] = await db
        .insert(schema.studentVerificationRequest)
        .values({
            userId: input.userId,
            firstName: input.firstName,
            lastName: input.lastName,
            certificateUrl: input.certificateUrl,
            studentCardUrl: input.studentCardUrl,
            university: input.university,
            fieldOfStudy: input.fieldOfStudy,
        })
        .returning()
    return result!
}

export const approveStudentVerificationQuery = async (
    db: DbOrTx,
    input: { requestId: string; reviewerId: string }
) => {
    const validityDays = getStudentValidityDays()
    const studentExpiresAt = new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000)
    
    return db.transaction(async (tx) => {
        const [request] = await tx
            .update(schema.studentVerificationRequest)
            .set({
                status: "approved",
                reviewedBy: input.reviewerId,
                reviewedAt: new Date(),
            })
            .where(eq(schema.studentVerificationRequest.id, input.requestId))
            .returning()

        if (!request) return null

        await tx
            .update(schema.user)
            .set({
                is_student: true,
                student_verified_at: new Date(),
                student_expires_at: studentExpiresAt,
            })
            .where(eq(schema.user.id, request.userId))

        return request
    })
}

export const rejectStudentVerificationQuery = async (
    db: DbOrTx,
    input: { requestId: string; reviewerId: string; rejectionReason: string; canResubmit: boolean }
) => {
    const [result] = await db
        .update(schema.studentVerificationRequest)
        .set({
            status: "rejected",
            rejectionReason: input.rejectionReason,
            canResubmit: input.canResubmit,
            reviewedBy: input.reviewerId,
            reviewedAt: new Date(),
        })
        .where(eq(schema.studentVerificationRequest.id, input.requestId))
        .returning()
    return result
}
