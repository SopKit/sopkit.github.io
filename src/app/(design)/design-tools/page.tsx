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
			description="Set up a grid, a shadow or a type scale and copy the CSS. Check the contrast of two colors, clean an SVG, draw a Mermaid diagram or turn a 3D model."
			route="/design-tools"
			tools={getAllToolsByCategory("design")}
			guideTitle="Three places to start"
			guidePoints={[
				"Colors: read one color in ten notations, OKLCH and CMYK included, then check it against its background. The contrast page also suggests the nearest color that passes.",
				"Layout and type: draw a CSS grid, try flexbox settings, or let one clamp() line handle a font size between phone and desktop.",
				"Files: the 3D viewer opens GLB, glTF, STL, OBJ, PLY and 3MF and measures the model. The font viewer shows weight, license and missing characters.",
			]}
			faqs={[
				{
					question: "Do Mermaid diagrams or 3D models leave my computer?",
					answer: "No. A diagram is drawn in a locked frame inside the page, and a 3D model is read and shown by your own graphics card.",
				},
				{
					question: "Which pages save a picture and not only CSS?",
					answer: "The Mermaid and sequence diagram pages and the pattern generator save SVG or PNG. Mesh gradients and noise textures are saved as PNG, and the SVG pages return a cleaned SVG.",
				},
			]}
		/>
	);
}
