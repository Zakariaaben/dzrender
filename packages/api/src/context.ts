import { auth } from "@dzrender/auth";

export interface CreateContextOptions {
	req: Request;
	waitUntil?: (promise: Promise<unknown>) => void;
}

function getClientIp(req: Request): string {
	const xForwardedFor = req.headers.get("x-forwarded-for");
	if (xForwardedFor) {
		return xForwardedFor.split(",")[0]?.trim() ?? "unknown";
	}

	const xRealIp = req.headers.get("x-real-ip");
	if (xRealIp) {
		return xRealIp;
	}

	const cfConnectingIp = req.headers.get("cf-connecting-ip");
	if (cfConnectingIp) {
		return cfConnectingIp;
	}

	return "unknown";
}

export async function createContext({ req, waitUntil }: CreateContextOptions) {
	const session = await auth.api.getSession({
		headers: req.headers,
	});
	return {
		session,
		waitUntil,
		clientIp: getClientIp(req),
	};
}

export type Context = Awaited<ReturnType<typeof createContext>>;
