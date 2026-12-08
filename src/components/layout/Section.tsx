import * as React from "react";
import { Section as AstryxSection } from "@astryxdesign/core/Section";
import { cn } from "@/lib/utils";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
	spacing?: "compact" | "default" | "loose" | "none";
	padding?: "compact" | "default" | "loose" | "none";
	divided?: boolean;
}

// Vertical rhythm only; colour, borders and surfaces come from Astryx Section.
const SPACING_MAP = {
	none: "py-0",
	compact: "py-8 sm:py-12",
	default: "py-12 sm:py-16",
	loose: "py-16 sm:py-20",
};

export function Section({
	spacing,
	padding,
	divided = false,
	className,
	children,
	...props
}: SectionProps) {
	const activeSpacing = padding || spacing || "default";
	return (
		<AstryxSection
			variant="transparent"
			padding={0}
			dividers={divided ? ["top"] : undefined}
			className={cn("w-full", SPACING_MAP[activeSpacing], className)}
			{...props}
		>
			{children}
		</AstryxSection>
	);
}
