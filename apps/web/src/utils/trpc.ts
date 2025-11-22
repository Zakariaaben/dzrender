import { createTRPCContext } from "@trpc/tanstack-react-query";
import type { AppRouter } from "@dzrender/api/routers/index";

export const { TRPCProvider, useTRPC, useTRPCClient  } =
	createTRPCContext<AppRouter>();
