import { TelegramBot } from "typescript-telegram-bot-api"

const TELEGRAM_GROUP_ID = "-1003599532577"

export const TELEGRAM_TOPICS = {
    ACHATS: 2,
    UTILISATEURS_INSCRITS: 6,
    DEMANDES_OFFRE_ETUDIANT: 7,
    CONTACT: 10,
} as const

type TopicId = typeof TELEGRAM_TOPICS[keyof typeof TELEGRAM_TOPICS]

let _telegramBot: TelegramBot | null = null

function getTelegramBot(): TelegramBot | null {
    if (_telegramBot) return _telegramBot

    const token = process.env.TELEGRAM_BOT_TOKEN

    if (!token) {
        console.warn("[Telegram] Bot token not configured, notifications disabled")
        return null
    }

    _telegramBot = new TelegramBot({ botToken: token })
    return _telegramBot
}

async function sendToTopic(topicId: TopicId, message: string): Promise<boolean> {
    const bot = getTelegramBot()

    if (!bot) {
        return false
    }

    try {
        await bot.sendMessage({
            chat_id: TELEGRAM_GROUP_ID,
            message_thread_id: topicId,
            text: message,
            parse_mode: "HTML",
        })
        return true
    } catch (error) {
        console.error("[Telegram] Failed to send message:", error)
        return false
    }
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
}

function formatDate(date: Date): string {
    return date.toLocaleString("fr-DZ", {
        timeZone: "Africa/Algiers",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

interface PaymentNotificationData {
    userName: string
    userEmail: string
    packName: string
    credits: number
    amountPaidDzd: number
    discountDzd?: number
    paymentMethod?: string | null
}

export async function notifyNewPayment(data: PaymentNotificationData): Promise<boolean> {
    const discountLine = data.discountDzd && data.discountDzd > 0
        ? `\n<b>Remise:</b> ${data.discountDzd} DZD`
        : ""

    const paymentMethodLine = data.paymentMethod
        ? `\n<b>Méthode:</b> ${data.paymentMethod}`
        : ""

    const message = `<b>Nouvel achat</b>

<b>Client:</b> ${escapeHtml(data.userName)}
<b>Email:</b> ${escapeHtml(data.userEmail)}

<b>Pack:</b> ${escapeHtml(data.packName)}
<b>Crédits:</b> ${data.credits}
<b>Montant payé:</b> ${data.amountPaidDzd} DZD${discountLine}${paymentMethodLine}

<b>Date:</b> ${formatDate(new Date())}`

    return sendToTopic(TELEGRAM_TOPICS.ACHATS, message)
}

interface NewUserNotificationData {
    userName: string
    userEmail: string
}

export async function notifyNewUser(data: NewUserNotificationData): Promise<boolean> {
    const message = `<b>Nouvel utilisateur inscrit</b>

<b>Nom:</b> ${escapeHtml(data.userName)}
<b>Email:</b> ${escapeHtml(data.userEmail)}
<b>Connexion via:</b> Google

<b>Date:</b> ${formatDate(new Date())}`

    return sendToTopic(TELEGRAM_TOPICS.UTILISATEURS_INSCRITS, message)
}

interface StudentOfferRequestData {
    userName: string
    userEmail: string
    firstName: string
    lastName: string
    university: string
    fieldOfStudy: string
    requestId: string
}

export async function notifyStudentOfferRequest(data: StudentOfferRequestData): Promise<boolean> {
    const message = `<b>Nouvelle demande offre étudiant</b>

<b>Utilisateur:</b> ${escapeHtml(data.userName)}
<b>Email:</b> ${escapeHtml(data.userEmail)}

<b>Nom complet:</b> ${escapeHtml(data.firstName)} ${escapeHtml(data.lastName)}
<b>Université:</b> ${escapeHtml(data.university)}
<b>Filière:</b> ${escapeHtml(data.fieldOfStudy)}

<b>ID Demande:</b> <code>${data.requestId}</code>
<b>Date:</b> ${formatDate(new Date())}`

    return sendToTopic(TELEGRAM_TOPICS.DEMANDES_OFFRE_ETUDIANT, message)
}

interface ContactNotificationData {
    name: string
    email: string
    subject: string
    message: string
}

export async function notifyNewContact(data: ContactNotificationData): Promise<boolean> {
    const msg = `<b>Nouveau message de contact</b>

<b>Nom:</b> ${escapeHtml(data.name)}
<b>Email:</b> ${escapeHtml(data.email)}
<b>Sujet:</b> ${escapeHtml(data.subject)}

<b>Message:</b>
${escapeHtml(data.message)}

<b>Date:</b> ${formatDate(new Date())}`

    return sendToTopic(TELEGRAM_TOPICS.CONTACT, msg)
}
