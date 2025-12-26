import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";
import { submitContactInputSchema, CONTACT_SUBJECT_LABELS } from "@dzrender/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/logo";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import type z from "zod";

export const Route = createFileRoute("/contact")({
	component: ContactPage,
});

function ContactPage() {
	const trpc = useTRPC();
	const [submitted, setSubmitted] = useState(false);

	const submitMutation = useMutation({
		...trpc.contacts.submit.mutationOptions(),
		onSuccess: (data) => {
			toast.success(data.message);
			setSubmitted(true);
		},
		onError: (error) => {
			toast.error("Erreur lors de l'envoi", {
				description: error.message || "Veuillez réessayer.",
			});
		},
	});

	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			subject: "general",
			message: "",
		} as z.input<typeof submitContactInputSchema>,
		onSubmit: async ({ value }) => {
			submitMutation.mutate(value);
		},
		validators: {
			onSubmit: submitContactInputSchema,
		},
	});

	if (submitted) {
		return (
			<div className="min-h-screen bg-background flex items-center justify-center">
				<div className="max-w-md text-center space-y-6 px-6">
					<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
						<CheckCircle2 className="h-8 w-8 text-green-600" />
					</div>
					<h1 className="text-2xl font-bold">Message envoyé</h1>
					<p className="text-muted-foreground">
						Nous avons bien reçu votre message et vous répondrons dans les 48
						heures.
					</p>
					<Link to="/">
						<Button>Retour à l'accueil</Button>
					</Link>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background">
			<div className="container mx-auto px-6 py-12 max-w-2xl">
				<Link to="/">
					<Button variant="ghost" size="sm" className="mb-8 gap-2">
						<ArrowLeft className="h-4 w-4" />
						Retour
					</Button>
				</Link>

				<div className="text-center mb-12">
					<div className="flex justify-center mb-8">
						<Logo width={300} height={80} className="min-w-95 min-h-auto" />
					</div>
					<h1 className="text-4xl font-bold mb-4">Contactez-nous</h1>
					<p className="text-lg text-muted-foreground">
						Une question ? Un problème ? Nous sommes là pour vous aider.
					</p>
				</div>

				<form
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
					className="space-y-6 bg-card border rounded-lg p-8"
				>
					<form.Field name="name">
						{(field) => (
							<div className="space-y-2">
								<Label htmlFor="name">Nom complet</Label>
								<Input
									id="name"
									placeholder="Votre nom"
									value={field.state.value}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
								{field.state.meta.errors[0] && (
									<p className="text-sm text-destructive">
										{(field.state.meta.errors[0].message)}
									</p>
								)}
							</div>
						)}
					</form.Field>

					<form.Field name="email">
						{(field) => (
							<div className="space-y-2">
								<Label htmlFor="email">Email</Label>
								<Input
									id="email"
									type="email"
									placeholder="votre@email.com"
									value={field.state.value}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
								{field.state.meta.errors[0] && (
									<p className="text-sm text-destructive">
										{(field.state.meta.errors[0].message)}
									</p>
								)}
							</div>
						)}
					</form.Field>

					<form.Field name="subject">
						{(field) => (
							<div className="space-y-2">
								<Label htmlFor="subject">Sujet</Label>
								<Select
									value={field.state.value}
									onValueChange={(value) =>
										field.handleChange(
											value as "general" | "support" | "billing" | "student"
										)
									}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{Object.entries(CONTACT_SUBJECT_LABELS).map(
											([key, label]) => (
												<SelectItem key={key} value={key}>
													{label}
												</SelectItem>
											)
										)}
									</SelectContent>
								</Select>
							</div>
						)}
					</form.Field>

					<form.Field name="message">
						{(field) => (
							<div className="space-y-2">
								<Label htmlFor="message">Message</Label>
								<Textarea
									id="message"
									placeholder="Décrivez votre demande..."
									rows={6}
									value={field.state.value}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
								{field.state.meta.errors[0] && (
									<p className="text-sm text-destructive">
										{(field.state.meta.errors[0].message)}
									</p>
								)}
							</div>
						)}
					</form.Field>

					<form.Subscribe selector={(state) => state.canSubmit}>
						{(canSubmit) => (
							<Button
								type="submit"
								className="w-full"
								disabled={submitMutation.isPending || !canSubmit}
							>
								{submitMutation.isPending && (
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								)}
								Envoyer le message
							</Button>
						)}
					</form.Subscribe>
				</form>

				<p className="mt-8 text-center text-sm text-muted-foreground">
					Nous répondons généralement sous 48 heures.
				</p>
			</div>
		</div>
	);
}
