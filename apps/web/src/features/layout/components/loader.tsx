export default function Loader() {
	return (
		<div
			className="fixed inset-0 flex items-center justify-center"
			role="status"
			aria-label="Loading"
		>
			<div className="flex flex-col items-center gap-6">
				<div className="relative size-20">
					<div className="absolute inset-0 bg-primary/20 blur-xl animate-pulse" />
					<svg viewBox="0 0 80 80" className="size-full" fill="none">
						<defs>
							<pattern id="loader-grid" width="10" height="10" patternUnits="userSpaceOnUse">
								<path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-muted-foreground/20" />
							</pattern>
						</defs>
						<rect width="80" height="80" fill="url(#loader-grid)" />

						<path d="M 15 15 L 65 15 L 65 65 L 15 65 Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className="text-primary animate-[blueprintDraw_3s_ease-in-out_infinite] [stroke-dasharray:200]" />
						<path d="M 15 40 L 45 40" stroke="currentColor" strokeWidth="1" className="text-primary/80 animate-[blueprintDraw_3s_ease-in-out_0.2s_infinite] [stroke-dasharray:30]" />
						<path d="M 45 15 L 45 40" stroke="currentColor" strokeWidth="1" className="text-primary/80 animate-[blueprintDraw_3s_ease-in-out_0.4s_infinite] [stroke-dasharray:25]" />
						<path d="M 25 65 L 25 55" stroke="currentColor" strokeWidth="1" className="text-primary/60 animate-[blueprintDraw_3s_ease-in-out_0.6s_infinite] [stroke-dasharray:10]" />
						<path d="M 35 65 L 35 55" stroke="currentColor" strokeWidth="1" className="text-primary/60 animate-[blueprintDraw_3s_ease-in-out_0.7s_infinite] [stroke-dasharray:10]" />
						<path d="M 50 15 L 60 15" stroke="currentColor" strokeWidth="2.5" className="text-muted-foreground/50 animate-[blueprintDraw_3s_ease-in-out_0.8s_infinite] [stroke-dasharray:10]" />

						<g className="animate-[perspectiveFade_3s_ease-in-out_infinite]">
							<path d="M 15 15 L 8 8" stroke="currentColor" strokeWidth="0.75" className="text-primary/40" />
							<path d="M 65 15 L 72 8" stroke="currentColor" strokeWidth="0.75" className="text-primary/40" />
							<path d="M 65 65 L 72 72" stroke="currentColor" strokeWidth="0.75" className="text-primary/40" />
							<path d="M 15 65 L 8 72" stroke="currentColor" strokeWidth="0.75" className="text-primary/40" />
							<path d="M 8 8 L 72 8 L 72 72 L 8 72 Z" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" className="text-muted-foreground/30" />
						</g>

						<circle cx="40" cy="40" r="2" className="fill-primary animate-pulse" />
						<circle cx="40" cy="40" r="6" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-primary/50 animate-ping" />
					</svg>
				</div>

				<div className="flex flex-col items-center gap-1">
					<span className="text-xs tracking-[0.3em] text-primary font-medium animate-pulse">DZRENDER</span>
					<span className="text-[10px] tracking-widest text-muted-foreground/60">2D → 3D</span>
				</div>
			</div>
		</div>
	);
}
