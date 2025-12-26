interface LogoProps {
	className?: string;
	width?: number;
	height?: number;
}

export function Logo({ className = "", width, height }: LogoProps) {
	return (
		<div
			className={className}
			style={{
				...(width && { width: `${width}px` }),
				...(height && { height: `${height}px` }),
				position: 'relative',
			}}
		>
			<img
				src="/logo-text.svg"
				alt="DzRender"
				className="dark:block hidden"
				style={{
					width: '100%',
					height: '100%',
				}}
			/>
			<img
				src="/logo-text-black.svg"
				alt="DzRender"
				className="dark:hidden block"
				style={{
					width: '100%',
					height: '100%',
				}}
			/>
		</div>
	);
}
