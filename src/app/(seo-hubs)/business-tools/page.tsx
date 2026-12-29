import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Business Tools: Invoices, Quotes and Pricing | SopKit",
	description: "Make an invoice, quotation, receipt or purchase order as a PDF, work out margins, markup and ad costs, and write a payment reminder or a proposal.",
	pathname: "/business-tools",
});

const groups = [
	{
		heading: "Bills and orders",
		blurb: "Pick the paper you need. Each one has its own fields and wording.",
		tools: pickTools(["invoice-generator-india", "invoice-hours", "quotation-generator", "proforma-invoice", "receipt-generator", "credit-note", "purchase-order", "packing-slip", "expense-report", "rent-receipt-generator"]),
	},
	{
		heading: "Prices and profit",
		blurb: "From one sale to the point where the month pays for itself.",
		tools: pickTools(["profit-margin-calculator", "markup-calculator", "break-even-calculator", "gst-calculator", "revenue-calculator", "commission-calculator", "meeting-cost-calculator"]),
	},
	{
		heading: "Advertising",
		blurb: "Check whether a campaign earned its money.",
		tools: pickTools(["roas-calculator", "cpc-calculator", "ctr-calculator", "conversion-rate"]),
	},
	{
		heading: "Letters and messages",
		blurb: "Drafts from your own facts. Read them before you send them.",
		tools: pickTools(["client-proposal-generator", "payment-reminder-generator", "google-business-profile-description-generator", "resignation-letter-generator", "leave-application-generator"]),
	},
];

export default function BusinessToolsHub() {
	return (
		<HubPage
			title="Business Tools"
			description="Documents and sums for a small business or a freelancer: invoices, quotations and receipts to save as PDF, prices and margins, and the letters that go with them."
			route="/business-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Business tools"
			guideTitle="Keeping the paperwork straight"
			guidePoints={[
				"Number invoices in one series without gaps, and never reuse a number, even for a bill that was cancelled.",
				"A quotation is an offer, a proforma invoice asks for payment before delivery, and only the invoice records the sale. Do not send one in place of another.",
				"To correct an invoice that is already out, issue a credit note. Changing the original leaves you and the customer with two versions.",
				"Save each PDF in your own folder. The site keeps no archive of what you made.",
			]}
			faqs={[
				{ question: "Is my client data stored?", answer: "No. It is not sent to us, and the page does not keep it either: the document is put together in your browser, and a reload empties the form. Download the PDF before you leave." },
				{ question: "Can I save the documents as a PDF?", answer: "Yes. Some pages have a button for the PDF. Others open the print window, where you choose Save as PDF as the printer." },
				{ question: "Is an invoice from here valid for GST?", answer: "The Indian invoice page has the fields a GST invoice needs, but the tax rate, HSN or SAC code and place of supply are for you to enter correctly. Businesses that must issue e-invoices also need the government portal, which this site is not connected to." },
			]}
		/>
	);
}
