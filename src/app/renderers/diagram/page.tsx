import type { Metadata } from "next";
import DiagramRendererClient from "./DiagramRendererClient";

export const metadata: Metadata = {
	title: "Diagram Renderer",
	robots: { index: false, follow: false },
};

export default function DiagramRendererPage() {
	return <DiagramRendererClient />;
}
