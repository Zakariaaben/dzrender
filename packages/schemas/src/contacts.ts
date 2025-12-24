import { z } from "zod";

export const CONTACT_SUBJECTS = ["general", "support", "billing", "student"] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export const CONTACT_STATUSES = ["unread", "read", "replied"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const contactSubjectSchema = z.enum(CONTACT_SUBJECTS);
export const contactStatusSchema = z.enum(CONTACT_STATUSES);

export const CONTACT_SUBJECT_LABELS: Record<ContactSubject, string> = {
	general: "Question générale",
	support: "Support technique",
	billing: "Facturation",
	student: "Vérification étudiant",
};

export const submitContactInputSchema = z.object({
	name: z.string().min(2, "Le nom doit contenir au moins 2 caractères").max(100),
	email: z.string().email("Adresse email invalide"),
	subject: contactSubjectSchema,
	message: z
		.string()
		.min(10, "Le message doit contenir au moins 10 caractères")
		.max(2000, "Le message ne peut pas dépasser 2000 caractères"),
});

export type SubmitContactInput = z.infer<typeof submitContactInputSchema>;

export const getContactInputSchema = z.object({
	contactId: z.string().uuid(),
});

export type GetContactInput = z.infer<typeof getContactInputSchema>;

export const updateContactStatusInputSchema = z.object({
	contactId: z.string().uuid(),
	status: contactStatusSchema,
});

export type UpdateContactStatusInput = z.infer<typeof updateContactStatusInputSchema>;
