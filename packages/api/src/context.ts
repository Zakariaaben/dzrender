import { auth } from "@dzrender/auth";

export interface CreateContextOptions {
	req: Request;
	waitUntil?: (promise: Promise<unknown>) => void;
}

export async function createContext({ req, waitUntil }: CreateContextOptions) {
	const session = await auth.api.getSession({
		headers: req.headers,
	});
	return {
		session,
		waitUntil,
	};
}

export type Context = Awaited<ReturnType<typeof createContext>>;
