import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { getAllTools, getAllToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Business Tools — Utilities for Startups & Shops | SopKit",
	description: "Free online business tools including invoice generators, rent receipt creators, leave applications, and GST calculators. Boost your business efficiency.",
	pathname: "/business-tools",
});

export default function BusinessToolsHub() {
	return (
		<HubPage
			title="Business Tools"
			description="Low-friction tools for business owners, freelancers, and startups. Generate invoices, print HRA rent receipts, draft HR letters, and estimate taxes easily."
			route="/business-tools"
		tools={Array.from(new Map([...getAllToolsByCategory("business"), ...getAllTools().filter(t => ["rent-receipt-generator","simple-invoice-generator","resignation-letter-generator","bio-data-maker","leave-application-generator","payment-reminder-generator","client-proposal-generator","product-description-generator"].includes(t.id))].map(t => [t.id, t])).values())}
			guideTitle="Business Tool Workflows"
			guidePoints={[
				"Use invoice and receipt generators to prepare client bills and claim tax deductions.",
				"Draft professional HR communications, including leave applications and resignation letters.",
				"All tools run entirely in the browser, ensuring your business data and client details remain completely private.",
			]}
			faqs={[
				{ question: "Is my client or business data saved?", answer: "No, all receipts, invoices, and documents are generated locally in your browser. We never store or upload your data." },
				{ question: "Are these tools free for commercial use?", answer: "Yes, you can use all generated invoices, receipts, and templates for your business or freelance projects for free." },
				{ question: "Can I download receipts as PDF?", answer: "Yes, click print or download to save receipts and invoices as high-quality PDF files." },
			]}
		/>
	);
}
