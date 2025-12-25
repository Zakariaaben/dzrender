import { AppSidebar, Loader, ImpersonationBanner } from "@/features/layout";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { Outlet, createFileRoute } from "@tanstack/react-router";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";


export const Route = createFileRoute("/dashboard/_navbar")({
	component: RouteComponent,


});

function RouteComponent() {
	const { data, isPending } = authClient.useSession();
	const navigate = Route.useNavigate();

	if (isPending) {
		return <Loader />;
	}

	if (!data?.user) {
		navigate({ to: "/login" });
	}

	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset>
				<header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
					<div className="flex items-center gap-2 px-4">
						<SidebarTrigger className="-ml-1" />
						<Separator orientation="vertical" className="mr-2 h-4" />

					</div>
				</header>
				<div className="flex flex-1 flex-col gap-4 p-4 pt-0">
					<Outlet />
				</div>
			</SidebarInset>
			<ImpersonationBanner />
		</SidebarProvider>
	)
}
