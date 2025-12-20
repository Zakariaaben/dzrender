import { studentDiscountConfigSchema, type StudentDiscountConfig } from "../schemas/student-discount"

const STUDENT_DISCOUNT_CONFIG = {
    enabled: true,
    discountPercent: 15,
    validityDays: 365,
    label: "Offre Étudiants",
    linkText: "Vous êtes étudiant ?",
    badgeText: "-15% Étudiants",
} as const satisfies StudentDiscountConfig

studentDiscountConfigSchema.parse(STUDENT_DISCOUNT_CONFIG)

export { STUDENT_DISCOUNT_CONFIG }

export const getStudentDiscountConfig = () => STUDENT_DISCOUNT_CONFIG

export const isStudentDiscountEnabled = () => STUDENT_DISCOUNT_CONFIG.enabled

export const getStudentDiscountPercent = () => STUDENT_DISCOUNT_CONFIG.discountPercent

export const getStudentValidityDays = () => STUDENT_DISCOUNT_CONFIG.validityDays

export const calculateStudentPrice = (originalPrice: number): number => {
    if (!STUDENT_DISCOUNT_CONFIG.enabled) return originalPrice
    return Math.round(originalPrice * (1 - STUDENT_DISCOUNT_CONFIG.discountPercent / 100))
}
