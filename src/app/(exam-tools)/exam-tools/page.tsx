import { buildCanonicalUrl } from "@/seo/canonical";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import ExamPillar from "@/components/pillars/ExamPillar";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import CategoryToolGrid from "@/components/seo/CategoryToolGrid";

export const metadata = {
	title: "Free Exam Image & Form Tools Online - No Signup | SopKit",
	description: "Prepare photos, signatures, and PDFs for online UPSC, SSC, NEET, and JEE forms. Crop, resize, and compress to exact KB limits securely in your browser.",
	alternates: {
		canonical: buildCanonicalUrl("/exam-tools"),
	},
	openGraph: {
		title: "Free Exam Image & Form Tools Online - No Signup | SopKit",
		description: "Prepare photos, signatures, and PDFs for online UPSC, SSC, NEET, and JEE forms. Crop, resize, and compress to exact KB limits securely in your browser.",
		url: buildCanonicalUrl("/exam-tools"),
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		site: "@sopkit",
		title: "Free Exam Image & Form Tools Online - No Signup | SopKit",
		description: "Prepare photos, signatures, and PDFs for online UPSC, SSC, NEET, and JEE forms. Crop, resize, and compress to exact KB limits securely in your browser.",
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

export default async function ToolPage() {
	const tool = {
		id: "exam-tools",
		name: "Exam Image & Form Tools",
		description: "Resize and compress photos, signatures, and PDF certificates to the limits in the official exam notices, with the notice and the date we read it shown in the tool.",
		route: "/exam-tools",
		category: "exam-tools",
		article: `
## Files for exam and government forms
Every exam portal has its own limits for the photo, the signature and the PDF certificates, and the form refuses a file that is one kilobyte over. Each tool here opens with the limits of one exam, shows which official notice they come from and the date we read it, and tells you when a file cannot reach the limit. Rules change every year, so check the current notice before you submit.

### NEET, JEE Main and CUET
NEET 2026 and JEE Main 2027 ask for a photo of 10 to 200 KB and a signature of 10 to 100 KB. CUET 2026 allows 10 to 50 KB for the signature. The postcard photo for NEET is a print you bring to the exam centre, not an upload.

### UPSC and SSC
UPSC takes a photo of 20 to 200 KB and one file with three signatures, one below the other, of 20 to 100 KB. SSC takes the photo live in the application, so the only file to prepare is a signature of 10 to 20 KB.

### Your files stay on your device
Cropping, resizing and compressing happen inside your browser. SopKit is not connected to any exam body.
        `
	};

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CollectionPageJsonLd groupKey="exam-tools" name="Exam Image & Form Tools" description="Free browser-based tools to crop, resize, and compress photos, signatures, and PDFs to official exam form limits." />
			<ExamPillar />
			<CategoryToolGrid
				categorySlug="exam-tools"
				heading="All exam tools"
				intro="Every exam-form utility on SopKit: photo and signature resizers, KB-target compressors, and PDF preparers for UPSC, SSC, NEET, JEE, and more."
			/>
		</ToolLayout>
	);
}
