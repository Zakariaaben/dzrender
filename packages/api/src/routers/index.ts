import { protectedProcedure, publicProcedure, router, t } from "../index";
import { checkoutRouter } from "./checkout";
import { creditsRouter } from "./credits";
import { generationsRouter } from "./generations";
import { projectsRouter } from "./projects";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),
	privateData: protectedProcedure.query(({ ctx }) => {
		return {
			message: "This is private",
			user: ctx.session.user,
		};
	}),
	checkout: checkoutRouter,
	credits: creditsRouter,
	generations: generationsRouter,
	projects: projectsRouter,
});

export const createCaller = t.createCallerFactory(appRouter)


export type AppRouter = typeof appRouter;
