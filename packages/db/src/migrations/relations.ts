import { relations } from "drizzle-orm/relations";
import { user, session, generation, project, generationImage, generationMetrics, transaction, studentVerificationRequest, account, payment } from "./schema";

export const sessionRelations = relations(session, ({one}) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id]
	}),
}));

export const userRelations = relations(user, ({many}) => ({
	sessions: many(session),
	generations: many(generation),
	projects: many(project),
	transactions: many(transaction),
	studentVerificationRequests_userId: many(studentVerificationRequest, {
		relationName: "studentVerificationRequest_userId_user_id"
	}),
	studentVerificationRequests_reviewedBy: many(studentVerificationRequest, {
		relationName: "studentVerificationRequest_reviewedBy_user_id"
	}),
	accounts: many(account),
	payments: many(payment),
}));

export const generationRelations = relations(generation, ({one, many}) => ({
	user: one(user, {
		fields: [generation.userId],
		references: [user.id]
	}),
	project: one(project, {
		fields: [generation.projectId],
		references: [project.id]
	}),
	generation: one(generation, {
		fields: [generation.parentId],
		references: [generation.id],
		relationName: "generation_parentId_generation_id"
	}),
	generations: many(generation, {
		relationName: "generation_parentId_generation_id"
	}),
	generationImages: many(generationImage),
	generationMetrics: many(generationMetrics),
}));

export const projectRelations = relations(project, ({one, many}) => ({
	generations: many(generation),
	user: one(user, {
		fields: [project.userId],
		references: [user.id]
	}),
}));

export const generationImageRelations = relations(generationImage, ({one}) => ({
	generation: one(generation, {
		fields: [generationImage.generationId],
		references: [generation.id]
	}),
}));

export const generationMetricsRelations = relations(generationMetrics, ({one}) => ({
	generation: one(generation, {
		fields: [generationMetrics.generationId],
		references: [generation.id]
	}),
}));

export const transactionRelations = relations(transaction, ({one}) => ({
	user: one(user, {
		fields: [transaction.userId],
		references: [user.id]
	}),
}));

export const studentVerificationRequestRelations = relations(studentVerificationRequest, ({one}) => ({
	user_userId: one(user, {
		fields: [studentVerificationRequest.userId],
		references: [user.id],
		relationName: "studentVerificationRequest_userId_user_id"
	}),
	user_reviewedBy: one(user, {
		fields: [studentVerificationRequest.reviewedBy],
		references: [user.id],
		relationName: "studentVerificationRequest_reviewedBy_user_id"
	}),
}));

export const accountRelations = relations(account, ({one}) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id]
	}),
}));

export const paymentRelations = relations(payment, ({one}) => ({
	user: one(user, {
		fields: [payment.userId],
		references: [user.id]
	}),
}));