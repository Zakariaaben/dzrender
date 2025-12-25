import { createFileRoute } from "@tanstack/react-router";
import { useTRPC } from "@/utils/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Mail, Eye } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CONTACT_SUBJECT_LABELS, type ContactStatus } from "@dzrender/schemas";

export const Route = createFileRoute("/dashboard/_navbar/admin/contacts")({
	component: ContactsPage,
});

type FilterStatus = ContactStatus | "all";

function ContactsPage() {
	const trpc = useTRPC();
	const queryClient = Route.useRouteContext().queryClient;
	const [filter, setFilter] = useState<FilterStatus>("all");
	const [search, setSearch] = useState("");
	const [selectedContact, setSelectedContact] = useState<{
		id: string;
		name: string;
		email: string;
		subject: string;
		message: string;
		createdAt: Date;
	} | null>(null);

	const { data: contacts, isLoading } = useQuery(
		trpc.contacts.getAll.queryOptions()
	)

	const markAsReadMutation = useMutation({
		...trpc.contacts.markAsRead.mutationOptions(),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: trpc.contacts.getAll.queryKey(),
			})
		},
	})

	const updateStatusMutation = useMutation({
		...trpc.contacts.updateStatus.mutationOptions(),
		onSuccess: () => {
			toast.success("Statut mis à jour");
			queryClient.invalidateQueries({
				queryKey: trpc.contacts.getAll.queryKey(),
			})
		},
		onError: (error) => {
			toast.error(`Erreur: ${error.message}`);
		},
	})

	const handleViewContact = (contact: NonNullable<typeof contacts>[number]) => {
		setSelectedContact({
			id: contact.id,
			name: contact.name,
			email: contact.email,
			subject: contact.subject,
			message: contact.message,
			createdAt: new Date(contact.createdAt),
		})

		if (contact.status === "unread") {
			markAsReadMutation.mutate({ contactId: contact.id });
		}
	}

	const handleMarkAsReplied = (contactId: string) => {
		updateStatusMutation.mutate({ contactId, status: "replied" });
		setSelectedContact(null);
	}

	const filteredContacts =
		contacts?.filter((c) => {
			const matchesStatus = filter === "all" || c.status === filter;
			const searchLower = search.toLowerCase();
			const matchesSearch =
				!search ||
				c.name?.toLowerCase().includes(searchLower) ||
				c.email?.toLowerCase().includes(searchLower) ||
				c.message?.toLowerCase().includes(searchLower);
			return matchesStatus && matchesSearch;
		}) || [];

	const getStatusBadge = (status: string) => {
		switch (status) {
			case "unread":
				return (
					<Badge
						variant="secondary"
						className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200"
					>
						Non lu
					</Badge>
				)
			case "read":
				return (
					<Badge
						variant="secondary"
						className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200"
					>
						Lu
					</Badge>
				)
			case "replied":
				return (
					<Badge
						variant="secondary"
						className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200"
					>
						Répondu
					</Badge>
				)
			default:
				return <Badge variant="outline">{status}</Badge>;
		}
	}

	const getSubjectLabel = (subject: string) => {
		return (
			CONTACT_SUBJECT_LABELS[subject as keyof typeof CONTACT_SUBJECT_LABELS] ||
			subject
		)
	}

	return (
		<div className="flex flex-col gap-6 p-8">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Messages de contact</h1>
				<p className="text-muted-foreground">
					Gérer les messages reçus via le formulaire de contact.
				</p>
			</div>

			<div className="relative max-w-sm">
				<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
				<Input
					placeholder="Rechercher par nom, email, message..."
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					className="pl-9"
				/>
			</div>

			<Tabs
				defaultValue="all"
				value={filter}
				onValueChange={(v) => setFilter(v as FilterStatus)}
				className="w-full"
			>
				<TabsList>
					<TabsTrigger value="all">Tout</TabsTrigger>
					<TabsTrigger value="unread">Non lus</TabsTrigger>
					<TabsTrigger value="read">Lus</TabsTrigger>
					<TabsTrigger value="replied">Répondus</TabsTrigger>
				</TabsList>

				<div className="mt-6">
					{isLoading ? (
						<div className="flex justify-center py-12">
							<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
						</div>
					) : filteredContacts.length === 0 ? (
						<div className="text-center py-12 text-muted-foreground">
							Aucun message trouvé.
						</div>
					) : (
						<div className="rounded-md border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Nom</TableHead>
										<TableHead>Email</TableHead>
										<TableHead>Sujet</TableHead>
										<TableHead>Message</TableHead>
										<TableHead>Statut</TableHead>
										<TableHead>Date</TableHead>
										<TableHead className="text-right">Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredContacts.map((contact) => (
										<TableRow
											key={contact.id}
											className={
												contact.status === "unread" ? "bg-blue-50/50" : ""
											}
										>
											<TableCell className="font-medium">
												{contact.name}
											</TableCell>
											<TableCell>
												<a
													href={"mailto:${contact.email}"}
													className="text-primary hover:underline"
												>
													{contact.email}
												</a>
											</TableCell>
											<TableCell>{getSubjectLabel(contact.subject)}</TableCell>
											<TableCell className="max-w-[200px] truncate">
												{contact.message}
											</TableCell>
											<TableCell>{getStatusBadge(contact.status)}</TableCell>
											<TableCell>
												{format(new Date(contact.createdAt), "dd MMM yyyy", {
													locale: fr,
												})}
											</TableCell>
											<TableCell className="text-right">
												<div className="flex justify-end gap-2">
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleViewContact(contact)}
													>
														<Eye className="h-3 w-3 mr-1" />
														Voir
													</Button>
													<Button variant="outline" size="sm" asChild>
														<a href={"mailto:${contact.email}"}>
															<Mail className="h-3 w-3 mr-1" />
															Répondre
														</a>
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					)}
				</div>
			</Tabs>

			<Dialog
				open={!!selectedContact}
				onOpenChange={() => setSelectedContact(null)}
			>
				<DialogContent className="max-w-2xl">
					<DialogHeader>
						<DialogTitle>Message de {selectedContact?.name}</DialogTitle>
						<DialogDescription>
							Reçu le{" "}
							{selectedContact?.createdAt &&
								format(new Date(selectedContact.createdAt), "dd MMMM yyyy à HH:mm", {
									locale: fr,
								})}
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4">
						<div className="grid grid-cols-2 gap-4 text-sm">
							<div>
								<span className="text-muted-foreground">Email:</span>{" "}
								<a
									href={`mailto:${selectedContact?.email}`}
									className="text-primary hover:underline"
								>
									{selectedContact?.email}
								</a>
							</div>
							<div>
								<span className="text-muted-foreground">Sujet:</span>{" "}
								{selectedContact?.subject &&
									getSubjectLabel(selectedContact.subject)}
							</div>
						</div>

						<div className="bg-muted/50 p-4 rounded-lg">
							<p className="whitespace-pre-wrap">{selectedContact?.message}</p>
						</div>

						<div className="flex justify-end gap-2">
							<Button variant="outline" asChild>
								<a href={`mailto:${selectedContact?.email}`}>
									<Mail className="h-4 w-4 mr-2" />
									Répondre par email
								</a>
							</Button>
							{selectedContact && (
								<Button
									onClick={() => handleMarkAsReplied(selectedContact.id)}
									disabled={updateStatusMutation.isPending}
								>
									{updateStatusMutation.isPending && (
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									)}
									Marquer comme répondu
								</Button>
							)}
						</div>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	)
}
