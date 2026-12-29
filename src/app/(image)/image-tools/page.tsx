import ToolLayout from "@/components/tools/shared/ToolLayout";
import ImagePillar from "@/components/pillars/ImagePillar";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import CategoryToolGrid from "@/components/seo/CategoryToolGrid";

export const metadata = generateToolMetadata({
	name: "Image Tools",
	description: "Compress, resize, crop and convert pictures, set exact sizes for forms and print, and remove location data. The pictures stay in your browser.",
	route: "/image-tools",
	category: "image",
});

export default async function ToolPage() {
	const tool = {
        "id": "image-tools",
        "name": "Image Tools",
        "description": "Compress, resize, convert, crop and edit pictures in your browser, without uploading them.",
        "route": "/image-tools",
        "category": "image",
        "article": `
## Pick the tool by the problem
**The file is too large:** the image compressor reduces KB and keeps the pixels. If the picture is also bigger than it needs to be, resize it first, because that saves more than any quality setting.

**The form or print shop asks for a size:** use the resizer for pixels, and the centimetre resizer for prints such as 3.5 x 4.5 cm. The DPI converter can change the print density alone and leave every pixel as it is.

**The format is refused:** convert HEIC photos from an iPhone to JPG, or WebP to PNG.

**The background has to go:** the background remover clears a plain backdrop of one color, or cuts out a person with a small AI model that runs in your browser. A dog or a car in front of a busy street needs a photo editor.

### Where the work happens
Your browser does the editing on your own device and the picture is not uploaded. The AI image generator is the exception: it sends your text prompt to an outside service, and its page says so.
        `
};

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CollectionPageJsonLd groupKey="image" name="Online Image Tools" description="Free tools to compress, resize, convert, crop and edit images." />
			<ImagePillar />
			<CategoryToolGrid
				categorySlug="image"
				heading="All image tools"
				intro="Every image utility on SopKit, processed in your browser: compressors, converters, resizers, croppers and editors."
			/>
		</ToolLayout>
	);
}
