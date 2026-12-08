import type { Metadata } from "next";
import PersonSegmentationRendererClient from "./PersonSegmentationRendererClient";

export const metadata: Metadata = {
	title: "Local Person Segmentation",
	robots: { index: false, follow: false },
};

export default function PersonSegmentationRendererPage() {
	return <PersonSegmentationRendererClient />;
}
