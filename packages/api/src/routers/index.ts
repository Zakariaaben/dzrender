import { protectedProcedure, publicProcedure, router, t } from "../index";
import { checkoutRouter } from "./checkout";
import { creditsRouter } from "./credits";
import { generationsRouter } from "./generations";
import { projectsRouter } from "./projects";
import { metricsRouter } from "./metrics";
import { studentsRouter } from "./students";
import { contactsRouter } from "./contacts";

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
	metrics: metricsRouter,
	students: studentsRouter,
	contacts: contactsRouter,
});

export const createCaller = t.createCallerFactory(appRouter)


export type AppRouter = typeof appRouter;
