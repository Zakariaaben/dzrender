import { db } from "@dzrender/db"
import {
    getLatestStudentVerificationByUserQuery,
    getStudentVerificationByIdQuery,
    getPendingStudentVerificationsQuery,
    getAllStudentVerificationsQuery,
    insertStudentVerificationQuery,
    approveStudentVerificationQuery,
    rejectStudentVerificationQuery,
    getUserByIdQuery,
} from "@dzrender/db/queries"
import {
    submitStudentVerificationInputSchema,
    reviewStudentVerificationInputSchema,
    getStudentVerificationInputSchema,
} from "@dzrender/schemas"
import { TRPCError } from "@trpc/server"
import { protectedProcedure, adminProcedure, router } from ".."
import { deleteUploadThingFiles } from "../services/uploadthing"
import { notifyStudentOfferRequest } from "@dzrender/config/telegram"

const RESUBMIT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const studentsRouter = router({
    getMyVerificationStatus: protectedProcedure.query(async ({ ctx }) => {
        const userId = ctx.session.user.id

        const user = await getUserByIdQuery(db, userId)
        const latestRequest = await getLatestStudentVerificationByUserQuery(db, userId)

        return {
            isStudent: user?.is_student ?? false,
            studentExpiresAt: user?.student_expires_at ?? null,
            latestRequest: latestRequest ?? null,
        }
    }),

    submitVerification: protectedProcedure
        .input(submitStudentVerificationInputSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id

            const existingRequest = await getLatestStudentVerificationByUserQuery(db, userId)

            if (existingRequest?.status === "pending") {
                throw new TRPCError({
                    code: "CONFLICT",
                    message: "Vous avez déjà une demande en attente de validation.",
                })
            }

            if (existingRequest?.status === "rejected") {
                if (!existingRequest.canResubmit) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "Votre demande a été rejetée. Veuillez contacter le support pour plus d'informations.",
                    })
                }

                const rejectedAt = existingRequest.reviewedAt

                if (rejectedAt) {
                    const cooldownEndTime = new Date(rejectedAt).getTime() + RESUBMIT_COOLDOWN_MS
                    if (Date.now() < cooldownEndTime) {
                        const hoursRemaining = Math.ceil((cooldownEndTime - Date.now()) / (60 * 60 * 1000))
                        throw new TRPCError({
                            code: "TOO_MANY_REQUESTS",
                            message: `Veuillez attendre ${hoursRemaining} heure(s) avant de soumettre une nouvelle demande.`,
                        })
                    }
                }
            }

            const user = await getUserByIdQuery(db, userId)
            if (user?.is_student && user.student_expires_at && user.student_expires_at > new Date()) {
                throw new TRPCError({
                    code: "CONFLICT",
                    message: "Vous êtes déjà vérifié comme étudiant.",
                })
            }

            const request = await insertStudentVerificationQuery(db, {
                ...input,
                userId,
            })

            if (user) {
                notifyStudentOfferRequest({
                    userName: user.name,
                    userEmail: user.email,
                    firstName: input.firstName,
                    lastName: input.lastName,
                    university: input.university,
                    fieldOfStudy: input.fieldOfStudy,
                    requestId: request.id,
                }).catch(err => console.error('[Students] Telegram notification failed:', err))
            }

            return { success: true, requestId: request.id }
        }),

    getPendingVerifications: adminProcedure.query(async () => {
        return getPendingStudentVerificationsQuery(db)
    }),

    getAllVerifications: adminProcedure.query(async () => {
        return getAllStudentVerificationsQuery(db)
    }),

    getVerificationById: adminProcedure
        .input(getStudentVerificationInputSchema)
        .query(async ({ input }) => {
            const request = await getStudentVerificationByIdQuery(db, input.requestId)

            if (!request) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Demande non trouvée",
                })
            }

            return request
        }),

    reviewVerification: adminProcedure
        .input(reviewStudentVerificationInputSchema)
        .mutation(async ({ ctx, input }) => {
            const reviewerId = ctx.session.user.id

            const request = await getStudentVerificationByIdQuery(db, input.requestId)

            if (!request) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Demande non trouvée",
                })
            }

            if (request.status !== "pending") {
                throw new TRPCError({
                    code: "CONFLICT",
                    message: "Cette demande a déjà été traitée.",
                })
            }

            if (input.action === "approve") {
                await approveStudentVerificationQuery(db, {
                    requestId: input.requestId,
                    reviewerId,
                })
            } else {
                await rejectStudentVerificationQuery(db, {
                    requestId: input.requestId,
                    reviewerId,
                    rejectionReason: input.rejectionReason!,
                    canResubmit: input.canResubmit ?? false,
                })

                const urlsToDelete = [request.certificateUrl, request.studentCardUrl].filter(Boolean)
                if (urlsToDelete.length > 0) {
                    await deleteUploadThingFiles(urlsToDelete)
                }
            }

            return { success: true }
        }),
})
