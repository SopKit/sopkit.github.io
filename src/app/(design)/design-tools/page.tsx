import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { getAllToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Design & Diagram Tools — CSS, SVG, Mermaid & 3D | SopKit",
	description: "Build CSS gradients, grids, filters, typography scales, contrast checks, SVG optimizations, Mermaid diagrams, and preview 3D models in your browser.",
	pathname: "/design-tools",
});

export default function DesignToolsHub() {
	return (
		<HubPage
			title="Design & Diagram Tools"
			description="Create modern CSS layouts, inspect fonts and SVGs, verify WCAG color contrast, render Mermaid diagrams, and view GLB, OBJ, and STL 3D models locally."
			route="/design-tools"
			tools={getAllToolsByCategory("design")}
			guideTitle="Design System & Visual Utilities"
			guidePoints={[
				"Preview OKLCH/HSL/HEX palettes, simulate color blindness, and check WCAG AA/AAA text contrast ratios.",
				"Generate clean CSS Grid, Flexbox, clamp() typography, shadows, filters, and seamless SVG patterns.",
				"Render Mermaid flowcharts and sequence diagrams or inspect GLB/OBJ/STL meshes offline.",
			]}
			faqs={[
				{
					question: "Do Mermaid diagrams or 3D models leave my computer?",
					answer: "No. Mermaid runs inside a strict isolated browser sandbox iframe and Three.js renders local 3D meshes directly in WebGL.",
				},
				{
					question: "Can I export clean SVG or PNG files?",
					answer: "Yes. Diagram editors, SVG optimizers, mesh gradients, and pattern generators provide direct PNG and sanitized SVG downloads.",
				},
			]}
		/>
	);
}
