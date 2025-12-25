import { publicProcedure, router, t } from "../index";
import { checkoutRouter } from "./checkout";
import { creditsRouter } from "./credits";
import { generationsRouter } from "./generations";
import { projectsRouter } from "./projects";
import { metricsRouter } from "./metrics";
import { studentsRouter } from "./students";
import { contactsRouter } from "./contacts";
import { usersRouter } from "./users";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),
	checkout: checkoutRouter,
	credits: creditsRouter,
	generations: generationsRouter,
	projects: projectsRouter,
	metrics: metricsRouter,
	students: studentsRouter,
	contacts: contactsRouter,
	users: usersRouter,
});

export const createCaller = t.createCallerFactory(appRouter)


export type AppRouter = typeof appRouter;
